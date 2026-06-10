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

const fs = require('fs');
const { MediaConvert } = require("@aws-sdk/client-mediaconvert");

const CATEGORY = 'VOD';
const DESCRIPTION = 'video on demand on aws';

const qvbrPresets = [
    {
        name: '_Mp4_Avc_Aac_16x9_1280x720p_4.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Mp4_Avc_Aac_16x9_1280x720p_4.5Mbps_qvbr.json'
    },
    {
        name: '_Mp4_Avc_Aac_16x9_1920x1080p_6Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Mp4_Avc_Aac_16x9_1920x1080p_6Mbps_qvbr.json'
    },
    {
        name: '_Mp4_Hevc_Aac_16x9_3840x2160p_20Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Mp4_Hevc_Aac_16x9_3840x2160p_20Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_1280x720p_6.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_1280x720p_6.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_480x270p_0.4Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_480x270p_0.4Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_1920x1080p_8.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_1920x1080p_8.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_640x360p_0.6Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_640x360p_0.6Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_1280x720p_3.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_1280x720p_3.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_640x360p_1.2Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_640x360p_1.2Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_1280x720p_5.0Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_1280x720p_5.0Mbps_qvbr.json'
    },
    {
        name: '_Ott_Dash_Mp4_Avc_16x9_960x540p_3.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Dash_Mp4_Avc_16x9_960x540p_3.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_1280x720p_3.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_1280x720p_3.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_480x270p_0.4Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_480x270p_0.4Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_1280x720p_5.0Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_1280x720p_5.0Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_640x360p_0.6Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_640x360p_0.6Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_1280x720p_6.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_1280x720p_6.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_640x360p_1.2Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_640x360p_1.2Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_1920x1080p_8.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_1920x1080p_8.5Mbps_qvbr.json'
    },
    {
        name: '_Ott_Hls_Ts_Avc_Aac_16x9_960x540p_3.5Mbps_qvbr',
        file: './lib/mediaconvert/presets/_Ott_Hls_Ts_Avc_Aac_16x9_960x540p_3.5Mbps_qvbr.json'
    }
];

// templates from v5.1.0 and older
const qvbrTemplates = [
    {
        name: '_Ott_2160p_Avc_Aac_16x9_qvbr',
        file: './lib/mediaconvert/templates/2160p_avc_aac_16x9_qvbr.json'
    },
    {
        name: '_Ott_1080p_Avc_Aac_16x9_qvbr',
        file: './lib/mediaconvert/templates/1080p_avc_aac_16x9_qvbr.json'
    },
    {
        name: '_Ott_720p_Avc_Aac_16x9_qvbr',
        file: './lib/mediaconvert/templates/720p_avc_aac_16x9_qvbr.json'
    }
];

const mediaPackageTemplates = [
    {
        name: '_Ott_2160p_Avc_Aac_16x9_mvod',
        file: './lib/mediaconvert/templates/2160p_avc_aac_16x9_mvod.json'
    },
    {
        name: '_Ott_1080p_Avc_Aac_16x9_mvod',
        file: './lib/mediaconvert/templates/1080p_avc_aac_16x9_mvod.json'
    },
    {
        name: '_Ott_720p_Avc_Aac_16x9_mvod',
        file: './lib/mediaconvert/templates/720p_avc_aac_16x9_mvod.json'
    }
];

// updated templates for v5.2.0 that don't use presets
const qvbrTemplatesNoPreset = [
    {
        name: '_Ott_2160p_Avc_Aac_16x9_qvbr_no_preset',
        file: './lib/mediaconvert/templates/2160p_avc_aac_16x9_qvbr_no_preset.json'
    },
    {
        name: '_Ott_1080p_Avc_Aac_16x9_qvbr_no_preset',
        file: './lib/mediaconvert/templates/1080p_avc_aac_16x9_qvbr_no_preset.json'
    },
    {
        name: '_Ott_720p_Avc_Aac_16x9_qvbr_no_preset',
        file: './lib/mediaconvert/templates/720p_avc_aac_16x9_qvbr_no_preset.json'
    }
];

const mediaPackageTemplatesNoPreset = [
    {
        name: '_Ott_2160p_Avc_Aac_16x9_mvod_no_preset',
        file: './lib/mediaconvert/templates/2160p_avc_aac_16x9_mvod_no_preset.json'
    },
    {
        name: '_Ott_1080p_Avc_Aac_16x9_mvod_no_preset',
        file: './lib/mediaconvert/templates/1080p_avc_aac_16x9_mvod_no_preset.json'
    },
    {
        name: '_Ott_720p_Avc_Aac_16x9_mvod_no_preset',
        file: './lib/mediaconvert/templates/720p_avc_aac_16x9_mvod_no_preset.json'
    }
];

const portraitQvbrTemplatesNoPreset = qvbrTemplatesNoPreset.map(template => ({
    ...template,
    name: template.name.replace(/16x9/g, '9x16')
}));

const portraitMediaPackageTemplatesNoPreset = mediaPackageTemplatesNoPreset.map(template => ({
    ...template,
    name: template.name.replace(/16x9/g, '9x16')
}));

// Get the Account regional MediaConvert endpoint for making API calls
const GetEndpoints = async () => {
    const mediaconvert = new MediaConvert({customUserAgent: process.env.SOLUTION_IDENTIFIER});
    const data = await mediaconvert.describeEndpoints({MaxResults: 1});

    return {
        EndpointUrl: data.Endpoints[0].Url
    };
};

const _getPortraitName = (value) => {
    return value
        .replace(/16x9/g, '9x16')
        .replace(/(\d+)x(\d+)p/g, (_, width, height) => `${height}x${width}p`);
};

const _getPortraitTemplate = (params) => {
    params.Name = _getPortraitName(params.Name);

    params.Settings.OutputGroups.forEach(group => {
        group.Outputs.forEach(output => {
            output.NameModifier = _getPortraitName(output.NameModifier);

            const width = output.VideoDescription.Width;
            output.VideoDescription.Width = output.VideoDescription.Height;
            output.VideoDescription.Height = width;
        });
    });

    return params;
};

const _createTemplates = async (instance, templates, stackName, templateMapper = (params) => params) => {
    for (let tmpl of templates) {
        // Load template and set unique template name
        let params = templateMapper(JSON.parse(fs.readFileSync(tmpl.file, 'utf8')));
        params.Name = stackName + params.Name;
        params.Tags = {'SolutionId': 'SO0021'};

        await instance.createJobTemplate(params);
        console.log(`template created:: ${params.Name}`);
    }
};

const _listJobTemplates = async (instance) => {
    let nextToken;
    let jobTemplates = [];

    do {
        const params = {
            Category: CATEGORY,
            MaxResults: 100
        };
        if (nextToken) {
            params.NextToken = nextToken;
        }

        const data = await instance.listJobTemplates(params);
        jobTemplates = jobTemplates.concat(data.JobTemplates || []);
        nextToken = data.NextToken;
    } while (nextToken);

    return jobTemplates;
};

const Create = async (config) => {
    const mediaconvert = new MediaConvert({
        endpoint: config.EndPoint,
        region: process.env.AWS_REGION,
        customUserAgent: process.env.SOLUTION_IDENTIFIER
    });

    await _createTemplates(mediaconvert, mediaPackageTemplatesNoPreset, config.StackName);
    await _createTemplates(mediaconvert, qvbrTemplatesNoPreset, config.StackName);
    if (config.EnableVerticalVideo === 'true') {
        await _createTemplates(mediaconvert, portraitMediaPackageTemplatesNoPreset, config.StackName, _getPortraitTemplate);
        await _createTemplates(mediaconvert, portraitQvbrTemplatesNoPreset, config.StackName, _getPortraitTemplate);
    }

    return 'success';
};

const Update = async (config) => {
    const mediaconvert = new MediaConvert({
        endpoint: config.EndPoint,
        region: process.env.AWS_REGION,
        customUserAgent: process.env.SOLUTION_IDENTIFIER
    });

    let templatesNoPreset = 'false';
    let qvbrPortraitTemplatesNoPreset = 'false';
    let mediaPackagePortraitTemplatesNoPreset = 'false';
    const jobTemplates = await _listJobTemplates(mediaconvert);

    // Check if the current templates are MediaPackage are from 5.2.0 (no presets) or not.
    jobTemplates.forEach(template => {
        if (template.Name.includes(config.StackName) && template.Name.includes("_no_preset")) {
            templatesNoPreset = 'true';
        }
        if (template.Name.includes(config.StackName) && template.Name.includes("_9x16_qvbr_no_preset")) {
            qvbrPortraitTemplatesNoPreset = 'true';
        }
        if (template.Name.includes(config.StackName) && template.Name.includes("_9x16_mvod_no_preset")) {
            mediaPackagePortraitTemplatesNoPreset = 'true';
        }
    });
    // if there are no templates with '_no_preset', then this update is from an older version of solution
    // we need to create the new templates without deleting the old presets and templates
    if (templatesNoPreset == 'false') {
        console.log("Creating templates with no presets")
        await _createTemplates(mediaconvert, qvbrTemplatesNoPreset, config.StackName);
        await _createTemplates(mediaconvert, mediaPackageTemplatesNoPreset, config.StackName);
    }
    if (config.EnableVerticalVideo === 'true') {
        if (qvbrPortraitTemplatesNoPreset == 'false') {
            await _createTemplates(mediaconvert, portraitQvbrTemplatesNoPreset, config.StackName, _getPortraitTemplate);
        }
        if (mediaPackagePortraitTemplatesNoPreset == 'false') {
            await _createTemplates(mediaconvert, portraitMediaPackageTemplatesNoPreset, config.StackName, _getPortraitTemplate);
        }
    } else {
        await _deleteTemplates(mediaconvert, portraitMediaPackageTemplatesNoPreset, config.StackName, true);
        await _deleteTemplates(mediaconvert, portraitQvbrTemplatesNoPreset, config.StackName, true);
    }

    return 'success';
};

const _deletePresets = async (instance, presets, stackName) => {
    for (let preset of presets) {
        let name = stackName + preset.name;

        await instance.deletePreset({ Name: name });
        console.log(`preset deleted:: ${name}`);
    }
};

const _deleteTemplates = async (instance, templates, stackName, ignoreMissing = false) => {
    for (let tmpl of templates) {
        let name = stackName + tmpl.name;

        try {
            await instance.deleteJobTemplate({ Name: name });
            console.log(`template deleted:: ${name}`);
        } catch (err) {
            if (ignoreMissing && err.name === 'ResourceNotFoundException') {
                console.log(`template not found:: ${name}`);
            } else {
                throw err;
            }
        }
    }
};

const Delete = async (config) => {
    const mediaconvert = new MediaConvert({
        endpoint: config.EndPoint,
        region: process.env.AWS_REGION,
        customUserAgent: process.env.SOLUTION_IDENTIFIER
    });

    try {
        await _deleteTemplates(mediaconvert, mediaPackageTemplatesNoPreset, config.StackName);
        await _deleteTemplates(mediaconvert, qvbrTemplatesNoPreset, config.StackName);
        await _deleteTemplates(mediaconvert, portraitMediaPackageTemplatesNoPreset, config.StackName, true);
        await _deleteTemplates(mediaconvert, portraitQvbrTemplatesNoPreset, config.StackName, true);

        // if this Delete is happening after an update to an older version
        // then we also need to delete templates and presets from the older deployment 
        await _deleteTemplates(mediaconvert, qvbrTemplates, config.StackName);
        await _deleteTemplates(mediaconvert, mediaPackageTemplates, config.StackName)
        await _deletePresets(mediaconvert, qvbrPresets, config.StackName);

    } catch (err) {
        console.log(err);
        throw err;
    }

    return 'success';
};

module.exports = {
    getEndpoint: GetEndpoints,
    createTemplates: Create,
    updateTemplates: Update,
    deleteTemplates: Delete
};
