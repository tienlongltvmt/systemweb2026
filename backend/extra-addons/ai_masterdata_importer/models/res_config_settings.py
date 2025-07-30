# Created by trananhdung on 14/02/2022
# -*- coding: utf-8 -*-

from odoo import models, api, fields, _
import ast


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    @api.model
    def _get_deault_show_subtask_for_root(self):
        return eval(self.env['ir.config_parameter'].sudo().get_param('request.show_subtask_for_root') or True)

    @api.model
    def _get_default_show_leaf_task_in_process_detail(self):
        return eval(self.env['ir.config_parameter'].sudo().get_param('request.show_leaf_task_in_process_detail') or 'True')

    @api.model
    def _get_default_show_group_additional_request_by_department(self):
        return eval(self.env['ir.config_parameter'].sudo().get_param('request.show_group_additional_request_by_department') or 'False')

    show_subtask_for_root = fields.Boolean(string=_('Show sub-tasks for root request'),
                                           default=_get_deault_show_subtask_for_root)
    show_leaf_task_in_process_detail = fields.Boolean(string=_('Show leaf task in process detail'),
                                                      default=_get_default_show_leaf_task_in_process_detail)
    show_group_additional_request_by_department = fields.Boolean(string=_('Group additional request by Department'),
                                                                 default=_get_default_show_group_additional_request_by_department)
    show_leaf_task_in_group_request_list = fields.Boolean(string=_('Show leaf-tasks in group on request list screen'),
                                                          config_parameter='systemz_frontend.request_list_show_leaf',
                                                          default=True)
    show_sorting_leaf_in_group_request_list = fields.Char(string=_('Sorting leaf in group request list'),
                                                          config_parameter='systemz_frontend.request_list_sorting_config',
                                                          default='bas_from_date asc')

    def set_values(self):
        """
        Set value
        @return:
        """
        super(ResConfigSettings, self).set_values()
        self.env['ir.config_parameter'].sudo().set_param(
            'request.show_subtask_for_root', str(self.show_subtask_for_root)
        )
        self.env['ir.config_parameter'].sudo().set_param(
            'request.show_leaf_task_in_process_detail', str(self.show_leaf_task_in_process_detail)
        )
        self.env['ir.config_parameter'].sudo().set_param(
            'request.show_group_additional_request_by_department', str(self.show_group_additional_request_by_department)
        )

