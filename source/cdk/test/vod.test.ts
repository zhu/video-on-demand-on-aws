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

import '@aws-cdk/assert/jest';
import { Stack } from 'aws-cdk-lib';
import { SynthUtils } from '@aws-cdk/assert';
import * as VideoOnDemand from '../lib/vod-stack';

expect.addSnapshotSerializer({
    test: (val) => typeof val === 'string',
    print: (val) => {
        const valueReplacements = [
            {
                regex: /([A-Fa-f0-9]{64}).zip/,
                replacementValue: '[HASH REMOVED].zip'
            }
        ];

        return `${valueReplacements.reduce(
            (output, replacement) => output.replace(replacement.regex, replacement.replacementValue),
            val as string
        )}`;
    }
});

const toStableCloudFormation = (stack: Stack) => {
    const template = SynthUtils.toCloudFormation(stack) as any;

    Object.values(template.Resources).forEach((resource: any) => {
        if (resource.Type === 'AWS::Events::Rule') {
            delete resource.Properties.Tags;
        }
    });

    return template;
};

const stackNameTemplate = (templateName: string) => ({
    'Fn::Join': [
        '',
        [
            { Ref: 'AWS::StackName' },
            templateName
        ]
    ]
});

const mediaPackageTemplateCondition = (mediaPackageTemplate: string, qvbrTemplate: string) => ({
    'Fn::If': [
        'EnableMediaPackageCondition',
        stackNameTemplate(mediaPackageTemplate),
        stackNameTemplate(qvbrTemplate)
    ]
});

test('VideoOnDemand Stack Test', () => {
    const stack = new Stack();
    const vodTest = new VideoOnDemand.VideoOnDemand(stack, 'VideoOnDemand');
    expect(toStableCloudFormation(vodTest)).toMatchSnapshot();
});

test('vertical video parameter is wired into MediaConvert resources', () => {
    const stack = new Stack();
    const vodTest = new VideoOnDemand.VideoOnDemand(stack, 'VideoOnDemand');
    const template = toStableCloudFormation(vodTest);

    expect(template.Parameters.EnableVerticalVideo).toMatchObject({
        Type: 'String',
        Default: 'No',
        AllowedValues: ['Yes', 'No']
    });
    expect(template.Conditions.EnableVerticalVideoCondition).toEqual({
        'Fn::Equals': [
            { Ref: 'EnableVerticalVideo' },
            'Yes'
        ]
    });
    expect(template.Resources.MediaConvertTemplates.Properties.EnableVerticalVideo).toEqual({
        'Fn::If': ['EnableVerticalVideoCondition', 'true', 'false']
    });
});

test('input validation receives portrait templates and auto rotation when vertical video is enabled', () => {
    const stack = new Stack();
    const vodTest = new VideoOnDemand.VideoOnDemand(stack, 'VideoOnDemand');
    const template = toStableCloudFormation(vodTest);
    const inputValidate = Object.values(template.Resources).find((resource: any) =>
        resource.Type === 'AWS::Lambda::Function' &&
        resource.Properties.Description === 'Validates the input given to the workflow'
    ) as any;
    const env = inputValidate.Properties.Environment.Variables;

    expect(env.EnableVerticalVideo).toEqual({
        'Fn::If': ['EnableVerticalVideoCondition', 'true', 'false']
    });
    expect(env.InputRotate).toEqual({
        'Fn::If': ['EnableVerticalVideoCondition', 'AUTO', 'DEGREE_0']
    });
    expect(env.MediaConvert_Template_2160p_Portrait).toEqual(mediaPackageTemplateCondition(
        '_Ott_2160p_Avc_Aac_9x16_mvod_no_preset',
        '_Ott_2160p_Avc_Aac_9x16_qvbr_no_preset'
    ));
    expect(env.MediaConvert_Template_1080p_Portrait).toEqual(mediaPackageTemplateCondition(
        '_Ott_1080p_Avc_Aac_9x16_mvod_no_preset',
        '_Ott_1080p_Avc_Aac_9x16_qvbr_no_preset'
    ));
    expect(env.MediaConvert_Template_720p_Portrait).toEqual(mediaPackageTemplateCondition(
        '_Ott_720p_Avc_Aac_9x16_mvod_no_preset',
        '_Ott_720p_Avc_Aac_9x16_qvbr_no_preset'
    ));
});
