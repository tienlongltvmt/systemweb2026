import * as React from 'react';
import * as _ from 'lodash';
import { listDefaultImpact, listDefaultUrgency,
    listDefaultSecurity } from '@constants/defaultValue';
export const convertData = (data) => {
    const dataClone = {
        // assign_department_id: _.get(data, 'assign_department_id', false) ? ({
        //     id: _.get(data, 'assign_department_id', false),
        //     value: _.get(data, 'assign_department_id', false),
        //     label:  _.get(data, 'assign_department_name', ''),
        // }) : false,
        default_impact: listDefaultImpact.find((item) => item.value === _.get(data, 'default_impact', '')), // muc do quan trong
        default_urgency: listDefaultUrgency.find((item) => item.value === _.get(data, 'default_urgency', '')), // muc do uu tien 
        service_id: _.get(data, 'service_id', false) ? ({
            id: _.get(data, 'service_id', false),
            value: _.get(data, 'service_id', false),
            label:  _.get(data, 'service_name', ''),
        }) : false, // nhom chuc nang
        type_id: _.get(data, 'type_id', false) ? ({
            id: _.get(data, 'type_id', false),
            value: _.get(data, 'type_id', false),
            label:  _.get(data, 'type_name', ''),
        }) : false, // chu de
        category_id:  _.get(data, 'category_id', false) ? ({
            id: _.get(data, 'category_id', false),
            value: _.get(data, 'category_id', false),
            label:  _.get(data, 'category_name', ''),
            data: {
                code: '',
                id: _.get(data, 'category_id', false),
                name:  _.get(data, 'category_name', ''),
            },
        }) : false, // loai cong viec
        // user_id: _.get(data, 'user_id', false) ? ({
        //     id: _.get(data, 'user_id', false),
        //     value: _.get(data, 'user_id', false),
        //     label:  _.get(data, 'user_name', ''),
        // }) : false, // nguoi thuc hien 
        name_request:  `${_.get(data, 'name_request', '')} [sub-task]` , // tieu de
        expect_work_result:  `${_.get(data, 'expect_work_result', '')}` , // ket qua can dat duoc
        urgency_reason:  `${_.get(data, 'urgency_reason', '')}`,
        request_text: _.get(data, 'request_text', ''), //mo ta cong viec,
        s_user_id: _.get(data, 's_user_id', false) ? ({
            id: _.get(data, 's_user_id', false),
            value: _.get(data, 's_user_id', false),
            label:  _.get(data, 's_user_name', ''),
        }) : false,  // nguoi chu tri 
        date_assigned: '', // deadline
        deadline_date_parent: _.get(data, 'deadline_date', ''),
        partner_department_id: _.get(data, 'partner_department_id', false) ? ({
            id: _.get(data, 'partner_department_id', false),
            value: _.get(data, 'partner_department_id', false),
            label:  _.get(data, 'partner_department_name', ''),
        }) : false, // Phòng ban chủ trì
        project_id:  _.get(data, 'project_id', false) ? ({
            id: _.get(data, 'project_id', false),
            value: _.get(data, 'project_id', false),
            label: data?.project_name && data?.project_code ? `[${data?.project_code}] - ${data?.project_name}` : data?.project_name ?? '',
        }) : false, // du an
        unit_code_id:  _.get(data, 'unit_code_id', false) ? ({
            id: _.get(data, 'unit_code_id', false),
            value: _.get(data, 'unit_code_id', false),
            label:  _.get(data, 'unit_code_name', ''),
        }) : false, // ma co so
        attributes:  !_.isEmpty(data?.list_attribute_id) 
        ? _.get(data, 'list_attribute_id', []).map((attr) => {
            const convertNewAttr = {
                attribute_id: {id: attr.id, value: attr.id, label: attr.name },
                attribute_value: _.isEmpty(attr?.attribute_value) 
                    ? [] 
                    : attr.attribute_value.map((attrValue) => {
                        const dataItem = {
                            attribute_value_id: attrValue.id,
                            attribute_value: attrValue.name,
                            attribute_id: attr.id,
                            select: attrValue.select
                        };
                        return dataItem;
                    })
            // convertAttributeValue(attr.attribute_value, attr.id)
            };
            return convertNewAttr;
        }): [], // thuoc tinh
        request_type:data?.request_type ?? '',
    };
    return dataClone;
}; 
