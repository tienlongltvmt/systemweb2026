import * as React from 'react';
import * as _ from 'lodash';
import { listDefaultImpact, listDefaultUrgency,
    listDefaultSecurity } from '@constants/defaultValue';
export const convertData = (data) => {
    const dataClone = {
        ...data,
        assign_department_id: _.get(data, 'department.id', false) ? ({
            id: _.get(data, 'department.id', false),
            value: _.get(data, 'department.id', false),
            label:  _.get(data, 'department.name', ''),
        }) : false,
        default_impact: listDefaultImpact.find((item) => item.value === _.get(data, 'default_impact', '')), // muc do quan trong
        default_urgency: listDefaultUrgency.find((item) => item.value === _.get(data, 'default_urgency', '')), // muc do uu tien 
        service_id: _.get(data, 'service.id', false) ? ({
            id: _.get(data, 'service.id', false),
            value: _.get(data, 'service.id', false),
            label:  _.get(data, 'service.name', ''),
        }) : false, // nhom chuc nang
        type_id: _.get(data, 'request_type.id', false) ? ({
            id: _.get(data, 'request_type.id', false),
            value: _.get(data, 'request_type.id', false),
            label:  _.get(data, 'request_type.name', ''),
        }) : false, // chu de
        category_id:  _.get(data, 'category.id', false) ? ({
            id: _.get(data, 'category.id', false),
            value: _.get(data, 'category.id', false),
            label:  _.get(data, 'category.name', ''),
        }) : false, // loai cong viec
        user_id: _.get(data, 'user.id', false) ? ({
            id: _.get(data, 'user.id', false),
            value: _.get(data, 'user.id', false),
            label:  _.get(data, 'user.name', ''),
        }) : false, // nguoi thuc hien 
        name_request:  `${_.get(data, 'request_name', '')}` , // tieu de
        urgency_reason:  `${_.get(data, 'urgency_reason', '')}`,
        request_text: _.get(data, 'description', ''), //mo ta cong viec,
        expect_work_result: `${_.get(data, 'expect_work_result', '')}`, // ket qua can dat duoc
        s_user_id: _.get(data, 'presiding_user_id.id', false) ? ({
            id: _.get(data, 'presiding_user_id.id', false),
            value: _.get(data, 'presiding_user_id.id', false),
            label:  _.get(data, 'presiding_user_id.name', ''),
        }) : false,  // nguoi chu tri 
        date_assigned: '', // deadline 
        partner_department_id: _.get(data, 'presiding_department_id.id', false) ? ({
            id: _.get(data, 'presiding_department_id.id', false),
            value: _.get(data, 'presiding_department_id.id', false),
            label:  _.get(data, 'presiding_department_id.name', ''),
        }) : false, // Phòng ban chủ trì
        project_id:  _.get(data, 'project_id.id', false) ? ({
            id: _.get(data, 'project_id.id', false),
            value: _.get(data, 'project_id.id', false),
            label:  _.get(data, 'project_id.name', ''),
        }) : false, // du an
        unit_code_id:  _.get(data, 'unit_code_id', false) ? ({
            id: _.get(data, 'unit_code_id', false),
            value: _.get(data, 'unit_code_id', false),
            label:  _.get(data, 'unit_code_name', ''),
        }) : false, // ma co so
        attributes:  !_.isEmpty(data?.attributes) 
            ? _.get(data, 'attributes', []).map((attr) => {
                const convertNewAttr = {    
                    attribute_id: {id: attr.id, value: attr.id, label: attr.name },
                    attribute_value: !attr?.attribute_value
                        ? [] 
                        : [attr?.attribute_value].map((attrValue) => {
                                const dataItem = {
                                    attribute_value_id: attrValue.id,
                                    attribute_value: attrValue.name,
                                    attribute_id: attr.id,
                                    select: attrValue.select || true
                                };
                                return dataItem;
                            })
                };
                return convertNewAttr;
            }): [], // thuoc tinh
    };
    return dataClone;
}; 

export const convertDataWork = (data) => {
    const dataClone = {
        allow_level_pass: data?.allow_level_pass || false,
        assign_department_id: _.get(data, 'assign_department_id', false) ? ({
            id: _.get(data, 'assign_department_id', false),
            value: _.get(data, 'assign_department_id', false),
            label:  _.get(data, 'assign_department_name', ''),
        }) : false,
        default_impact: listDefaultImpact.find((item) => item.value === _.get(data, 'default_impact', '')), // muc do quan trong
        default_urgency: listDefaultUrgency.find((item) => item.value === _.get(data, 'default_urgency', '')), // muc do uu tien 
        security_level: listDefaultSecurity.find((item) => item.value === _.get(data, 'security_level', '')) || false, // muc do bao mat
        service_id: _.get(data, 'service_id', false) ? ({
            id: _.get(data, 'service_id', false),
            value: _.get(data, 'service_id', false),
            label: _.get(data, 'service_code', false) && _.get(data, 'service_name', false)
                ? `[${_.get(data, 'service_code', '')}] - ${_.get(data, 'service_name', '')}`
                : _.get(data, 'service_name', ''),
        }) : false, // nhom chuc nang
        type_id: _.get(data, 'type_id', false) ? ({
            id: _.get(data, 'type_id', false),
            value: _.get(data, 'type_id', false),
            label: _.get(data, 'type_code', false) && _.get(data, 'type_name', false)
                ? `${_.get(data, 'type_code', '')} - ${_.get(data, 'type_name', '')}`
                : _.get(data, 'type_name', ''),
        }) : false, // chu de
        category_id:  _.get(data, 'category_id', false) ? ({
            id: _.get(data, 'category_id', false),
            value: _.get(data, 'category_id', false),
            label: _.get(data, 'category_code', false) && _.get(data, 'category_name', false)
                ? `[${_.get(data, 'category_code', '')}] - ${_.get(data, 'category_name', '')}`
                : _.get(data, 'category_name', ''),
        }) : false, // loai cong viec
        user_id: _.get(data, 'user_id', false) ? ({
            id: _.get(data, 'user_id', false),
            value: _.get(data, 'user_id', false),
            label:  _.get(data, 'user_name', ''),
        }) : false, // nguoi thuc hien 
        name_request: `${_.get(data, 'name_request', '')}`, // mo ta cong viec
        urgency_reason:  `${_.get(data, 'urgency_reason', '')}`,
        request_text: _.get(data, 'request_text', ''), // mo ta cong viec
        request_text_html: _.get(data, 'request_text_html', ''), // mo ta cong viec
        expect_work_result: `${_.get(data, 'expect_work_result', '')}`, // ket qua can dat duoc
        s_user_id: _.get(data, 's_user_id', false) ? ({
            id: _.get(data, 's_user_id', false),
            value: _.get(data, 's_user_id', false),
            label:  _.get(data, 's_user_name', ''),
        }) : false,  // nguoi chu tri 
        date_assigned: false, // deadline ,
        deadline_date: _.get(data, 'deadline_date', ''),
        partner_department_id: _.get(data, 'partner_department_id', false) ? ({
            id: _.get(data, 'partner_department_id', false),
            value: _.get(data, 'partner_department_id', false),
            label:  _.get(data, 'partner_department_name', ''),
        }) : false, // Phòng ban chủ trì
        reason_id: _.get(data, 'reason_id', false) ? ({
            id: _.get(data, 'reason_id', false),
            value: _.get(data, 'reason_id', false),
            label:  _.get(data, 'reason_name', ''),
        }) : false,  // ly do
        short_name: data?.short_name || '',
        note: data?.note || '',
        attributes:  !_.isEmpty(data?.list_attribute_id) 
            ? _.get(data, 'list_attribute_id', []).map((attr) => {
                const convertNewAttr = {
                    attribute_id: {
                        id: attr.id, 
                        value: attr.id, 
                        label: attr.code && attr.name ? `[${attr.code}] - ${attr.name}` : attr.name 
                    },
                    attribute_value: _.isEmpty(attr?.attribute_value) 
                        ? [] 
                        : attr.attribute_value.map((attrValue) => {
                            const dataItem = {
                                attribute_value_id: attrValue.id,
                                attribute_value: attrValue.code && attrValue.name ? `[${attrValue.code}] - ${attrValue.name}` : attrValue.name,
                                attribute_id: attr.id,
                                select: attrValue.select
                            };
                            return dataItem;
                        })
                // convertAttributeValue(attr.attribute_value, attr.id)
                };
                return convertNewAttr;
            }): [], // thuoc tinh  du an
        budget_lines: _.isEmpty(data?.budget_lines)
            ? [{
                fund_center_id: null,
                commitment_group_id: null,
                budget_amount: '',
                advance_amount: '',
                residual_amount: '',
                cost_department_id: null
            }]
            : _.get(data, 'budget_lines', []).map((budgetItem) => {
                const budget = {
                    fund_center_id: _.get(budgetItem, 'fund_center_id', false) ? ({
                        id: _.get(budgetItem, 'fund_center_id', false),
                        value: _.get(budgetItem, 'fund_center_id', false),
                        label: `${_.get(budgetItem, 'fund_center_code', '')} - ${ _.get(budgetItem, 'fund_center_name', '')}`,
                    }) : false,
                    commitment_group_id: _.get(budgetItem, 'commitment_group_id', false) ? ({
                        id: _.get(budgetItem, 'commitment_group_id', false),
                        value: _.get(budgetItem, 'commitment_group_id', false),
                        label: `${_.get(budgetItem, 'commitment_group_code', '')} - ${_.get(budgetItem, 'commitment_group_name', '')}`,
                    }) : false,
                    budget_amount: budgetItem?.budget_amount || '',
                    advance_amount: budgetItem?.budget_amount || '',
                    residual_amount: budgetItem?.residual_amount || '',
                    cost_department_id: _.get(budgetItem, 'cost_department_id', false) ? ({
                        id: _.get(budgetItem, 'cost_department_id', false),
                        value: _.get(budgetItem, 'cost_department_id', false),
                        label: `${_.get(budgetItem, 'cost_department_code', '')} - ${_.get(budgetItem, 'cost_department_name', '')}`,
                    }) : false,
                };
                return budget;
            }),
        total_budget: _.isEmpty(data?.budget_lines)
            ? 0
            : (
                _.sumBy(data?.budget_lines, function (item) {
                    return _.isInteger(parseInt(item?.budget_amount || 0, 10) ) ? parseInt(item?.budget_amount || 0, 10) : 0;
                })
            )
    };
    return dataClone;
};