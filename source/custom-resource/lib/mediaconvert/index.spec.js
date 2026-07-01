/*********************************************************************************************************************
 *  Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.                                           *
 *                                                                                                                    *
 *  Licensed under the Apache License, Version 2.0 (the "License"). You may not use this file except in compliance    *
 *  with the License. A copy of the License is located at                                                             *
 *                                                                                                                    *
 *      http://www.apache.org/licenses/LICENSE-2.0                                                                    *
 *                                                                                                                    *
 *  or in the 'license' file accompanying this file. This file is distributed on an 'AS IS' BASIS, WITHOUT WARRANTIES *
 *  OR CONDITIONS OF ANY KIND, express or implied. See the License for the specific language governing permissions    *
 *  and limitations under the License.                                                                                *
 *********************************************************************************************************************/

const expect = require('chai').expect;
const path = require('path');
const { mockClient } = require("aws-sdk-client-mock");
const { 
    MediaConvertClient, 
    CreateJobTemplateCommand, 
    DescribeEndpointsCommand, 
    DeletePresetCommand, 
    DeleteJobTemplateCommand,
    ListJobTemplatesCommand
} = require('@aws-sdk/client-mediaconvert');

const lambda = require('./index.js');

const data = {
    JobTemplate: {
        Name: 'name'
    },
    Endpoints: [{
        Url: 'https://test.com'
    }]
};

const _config = {
    StackName: 'test',
    EndPoint: 'https://test.com',
    EnableMediaPackage: 'false',
    EnableVerticalVideo: 'false'
};

const _portrait_config = {
    ..._config,
    EnableVerticalVideo: 'true'
};

const update_data = {
    JobTemplates: [{ Name: 'test_Ott_720p_Avc_Aac_16x9_qvbr' }]
};

const update_data_no_preset = {
    JobTemplates: [{ Name: 'test_Ott_720p_Avc_Aac_16x9_qvbr_no_preset' }]
}

const update_data_portrait = {
    JobTemplates: [
        { Name: 'test_Ott_720p_Avc_Aac_16x9_qvbr_no_preset' },
        { Name: 'test_Ott_720p_Avc_Aac_9x16_qvbr_no_preset' },
        { Name: 'test_Ott_720p_Avc_Aac_9x16_mvod_no_preset' }
    ]
};

describe('#MEDIACONVERT::', () => {
    const mediaConvertClientMock = mockClient(MediaConvertClient);
    afterEach(() => mediaConvertClientMock.reset());

    describe('Create', () => {
        it('should return "SUCCESS" on create templates', async () => {
            mediaConvertClientMock.on(CreateJobTemplateCommand).resolves(data);

            const response = await lambda.createTemplates(_config);
            expect(response).to.equal('success');
        });

        it('should fail when createJobTemplate throws an exception', async () => {
            mediaConvertClientMock.on(CreateJobTemplateCommand).rejects('[Error: ERROR]');

            await lambda.createTemplates(_config).catch(err => {
                expect(err.toString()).to.equal('Error: [Error: ERROR]');
            });
        });

        it('should create portrait templates with swapped output dimensions when enabled', async () => {
            const createdTemplates = [];
            mediaConvertClientMock.on(CreateJobTemplateCommand).callsFake((params) => {
                createdTemplates.push(params);

                return Promise.resolve(data);
            });

            await lambda.createTemplates(_portrait_config);

            const portraitTemplate = createdTemplates.find((template) => template.Name.endsWith('_Ott_720p_Avc_Aac_9x16_qvbr_no_preset'));
            expect(portraitTemplate).not.to.be.undefined;
            expect(portraitTemplate.Name).to.equal('test_Ott_720p_Avc_Aac_9x16_qvbr_no_preset');
            expect(portraitTemplate.Settings.OutputGroups[0].Outputs.length).to.be.greaterThan(0);
            portraitTemplate.Settings.OutputGroups[0].Outputs.forEach((output) => {
                const dimensionToken = output.NameModifier.match(/(\d+)x(\d+)p/);
                expect(output.NameModifier).to.contain('9x16');
                expect(dimensionToken).not.to.be.null;
                expect(Number(dimensionToken[1])).to.be.lessThan(Number(dimensionToken[2]));
                expect(output.VideoDescription.Width).to.be.lessThan(output.VideoDescription.Height);
            });
        });

        it('should not create portrait templates when disabled', async () => {
            const createdNames = [];
            mediaConvertClientMock.on(CreateJobTemplateCommand).callsFake((params) => {
                createdNames.push(params.Name);

                return Promise.resolve(data);
            });

            await lambda.createTemplates(_config);

            createdNames.forEach((name) => expect(name).not.to.contain('9x16'));
        });
    });

    describe('Describe', () => {
        it('should return "SUCCESS" on describeEndpoints', async () => {
            mediaConvertClientMock.on(DescribeEndpointsCommand).resolves(data);

            const response = await lambda.getEndpoint(_config);
            expect(response.EndpointUrl).to.equal('https://test.com');
        });

        it('should fail when describeEndpoints throws an exception', async () => {
            mediaConvertClientMock.on(DescribeEndpointsCommand).rejects('[Error: ERROR]');

            await lambda.getEndpoint(_config).catch(err => {
                expect(err.toString()).to.equal('Error: [Error: ERROR]');
            });
        });
    });

    describe('Update', () => {
        it('should return "SUCCESS" on update templates', async () => {
            mediaConvertClientMock.on(ListJobTemplatesCommand).resolves(update_data);
            mediaConvertClientMock.on(CreateJobTemplateCommand).resolves(update_data);

            const response = await lambda.updateTemplates(_config);
            expect(response).to.equal('success');
        });

        it('should correctly handle updates when new templates do not exist', async () => {

            let wasCreateTemplateInvoked = false;
            let toBeCreated = [];

            mediaConvertClientMock.on(ListJobTemplatesCommand).resolves(update_data);
            mediaConvertClientMock.on(CreateJobTemplateCommand).callsFake((params) => {
                wasCreateTemplateInvoked = true;
                toBeCreated.push(params.Name);

                return Promise.resolve(data);
            });

            await lambda.updateTemplates(_config);
            expect(wasCreateTemplateInvoked).to.be.true;

            toBeCreated.forEach(item => expect(item.endsWith('_no_preset')).to.be.true);
        });

        it('should correctly handle update when new templates exist', async () => {
            let wasCreateTemplateInvoked = false;
            let toBeCreated = [];

            mediaConvertClientMock.on(ListJobTemplatesCommand).resolves(update_data_no_preset);
            mediaConvertClientMock.on(CreateJobTemplateCommand).callsFake((params) => {
                wasCreateTemplateInvoked = false;
                toBeCreated.push(params.Name);

                return Promise.resolve(data);
            });

            await lambda.updateTemplates(_config);
            expect(wasCreateTemplateInvoked).to.be.false;
            toBeCreated.forEach(item => expect(item.endsWith('_no_preset')).to.be.false);
        });

        it('should fail when listJobTemplates throws an exception', async () => {
            mediaConvertClientMock.on(ListJobTemplatesCommand).rejects('[Error: ERROR]');

            await lambda.updateTemplates(_config).catch(err => {
                expect(err.toString()).to.equal('Error: [Error: ERROR]');
            });
        });

        it('should create missing portrait templates on update when enabled', async () => {
            const createdNames = [];
            mediaConvertClientMock.on(ListJobTemplatesCommand).resolves(update_data_no_preset);
            mediaConvertClientMock.on(CreateJobTemplateCommand).callsFake((params) => {
                createdNames.push(params.Name);

                return Promise.resolve(data);
            });

            await lambda.updateTemplates(_portrait_config);

            expect(createdNames).to.include('test_Ott_720p_Avc_Aac_9x16_qvbr_no_preset');
            expect(createdNames).to.include('test_Ott_720p_Avc_Aac_9x16_mvod_no_preset');
        });

        it('should not create portrait templates when they exist on later pages', async () => {
            const createdNames = [];
            const listJobTemplatesRequests = [];
            let listJobTemplatesCalls = 0;
            mediaConvertClientMock.on(ListJobTemplatesCommand).callsFake((params) => {
                listJobTemplatesRequests.push(params);
                listJobTemplatesCalls += 1;

                if (listJobTemplatesCalls === 1) {
                    return Promise.resolve({
                        JobTemplates: [{ Name: 'other-stack-template' }],
                        NextToken: 'next-page'
                    });
                }

                return Promise.resolve(update_data_portrait);
            });
            mediaConvertClientMock.on(CreateJobTemplateCommand).callsFake((params) => {
                createdNames.push(params.Name);

                return Promise.resolve(data);
            });

            await lambda.updateTemplates(_portrait_config);

            expect(listJobTemplatesCalls).to.equal(2);
            expect(listJobTemplatesRequests[0]).to.include({
                Category: 'VOD',
                MaxResults: 20
            });
            expect(listJobTemplatesRequests[0]).not.to.have.property('NextToken');
            expect(listJobTemplatesRequests[1]).to.include({
                Category: 'VOD',
                MaxResults: 20,
                NextToken: 'next-page'
            });
            expect(createdNames).not.to.include('test_Ott_720p_Avc_Aac_9x16_qvbr_no_preset');
            expect(createdNames).not.to.include('test_Ott_720p_Avc_Aac_9x16_mvod_no_preset');
        });

        it('should delete portrait templates on update when disabled', async () => {
            const deletedNames = [];
            mediaConvertClientMock.on(ListJobTemplatesCommand).resolves(update_data_portrait);
            mediaConvertClientMock.on(DeleteJobTemplateCommand).callsFake((params) => {
                deletedNames.push(params.Name);

                return Promise.resolve();
            });

            await lambda.updateTemplates(_config);

            expect(deletedNames).to.include('test_Ott_720p_Avc_Aac_9x16_qvbr_no_preset');
            expect(deletedNames).to.include('test_Ott_720p_Avc_Aac_9x16_mvod_no_preset');
        });
    });

    describe('Delete', () => {
        it('should return "SUCCESS" on delete templates', async () => {
            mediaConvertClientMock.on(DeletePresetCommand).resolves();
            mediaConvertClientMock.on(DeleteJobTemplateCommand).resolves();

            const response = await lambda.deleteTemplates(_config);
            expect(response).to.equal('success');
        });

        it('should delete portrait templates even when currently disabled', async () => {
            const deletedNames = [];
            mediaConvertClientMock.on(DeletePresetCommand).resolves();
            mediaConvertClientMock.on(DeleteJobTemplateCommand).callsFake((params) => {
                deletedNames.push(params.Name);

                return Promise.resolve();
            });

            await lambda.deleteTemplates(_config);

            expect(deletedNames).to.include('test_Ott_720p_Avc_Aac_9x16_qvbr_no_preset');
            expect(deletedNames).to.include('test_Ott_720p_Avc_Aac_9x16_mvod_no_preset');
        });

        it('should ignore missing portrait templates on delete', async () => {
            mediaConvertClientMock.on(DeletePresetCommand).resolves();
            mediaConvertClientMock.on(DeleteJobTemplateCommand).callsFake((params) => {
                if (params.Name.includes('9x16')) {
                    return Promise.reject(Object.assign(new Error('not found'), { name: 'ResourceNotFoundException' }));
                }

                return Promise.resolve();
            });

            const response = await lambda.deleteTemplates(_config);
            expect(response).to.equal('success');
        });
    });
});
