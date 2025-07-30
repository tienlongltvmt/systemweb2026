import logging

from odoo import models, fields, api

_logger = logging.getLogger(__name__)


class GenericAssignPolicyRule(models.Model):
    _inherit = 'generic.assign.policy.rule'

    assign_type = fields.Selection(
        selection_add=[('department_manager', 'Department Manager'),
                       ('department_employee', 'Department Employee')],
        ondelete={'department_manager': 'cascade',
                  'department_employee': 'cascade'})  # TODO: Deprecated - need to remove
    assign_department_id = fields.Many2one(
        'hr.department', 'Department')
    assign_department_job_id = fields.Many2one('hr.job', string='Job',
                                               ondelete='restrict')  # TODO: Deprecated - need to remove

    @api.onchange('model_id')
    def _onchange_model_id_hr(self):
        for rec in self:
            rec.assign_department_id = False
            rec.assign_department_job_id = False

    @api.onchange('assign_department_id')
    def _onchange_assign_department_id(self):
        for rec in self:
            rec.assign_department_job_id = False

    def _get_assignee_department_manager(self, record, debug_log=None):
        self.ensure_one()
        if self.assign_department_id:
            manger = self.sudo().assign_department_id.manager_id.user_id
            if not manger:
                return False
            return {'user_id': manger.id}
        return False

    def _get_assignee_department_employee(self, record, debug_log=None):
        self.ensure_one()
        if self.assign_department_id:
            employees = self.sudo().assign_department_id.member_ids
            if self.assign_department_job_id:
                employees = employees.filtered(
                    lambda d: d.job_id == self.assign_department_job_id)
            users = employees.mapped('user_id')
            if not users:
                users = self.sudo().assign_department_id.manager_id.user_id
            if not users:
                return False

            user = self._choose_record(users, 'random')
            if user:
                return {'user_id': user.id}
        return False
