import * as React from 'react';
import * as _ from 'lodash';
import { listDefaultImpact, listDefaultUrgency,
    listDefaultSecurity } from '@constants/defaultValue';

export const convertData = (data) => {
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
        }) : false, // loai cong viec
        user_id: _.get(data, 'user_id', false) ? ({
            id: _.get(data, 'user_id', false),
            value: _.get(data, 'user_id', false),
            label:  _.get(data, 'user_name', ''),
        }) : false, // nguoi thuc hien 
        name_request: `${_.get(data, 'name_request', '')} [copy]`, // mo ta cong viec
        request_text: _.get(data, 'request_text_html', ''), // mo ta cong viec
        s_user_id: _.get(data, 's_user_id', false) ? ({
            id: _.get(data, 's_user_id', false),
            value: _.get(data, 's_user_id', false),
            label:  _.get(data, 's_user_name', ''),
        }) : false,  // nguoi chu tri 
        date_assigned: false, // deadline ,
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
