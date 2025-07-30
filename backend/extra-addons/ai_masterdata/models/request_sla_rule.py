from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, UserError


class SLARuleTagLine(models.Model):
    _inherit = "sla.rule.tag.line"

    name = fields.Char(string='Name')
    active = fields.Boolean(default=True)
    admin = fields.Boolean(string="Admin", default=False)
    assignment_rule_linked = fields.Boolean(string=_('Linked to Assignment Rule'),
                                            default=False)
    type_id = fields.Many2one(comodel_name='request.type', related='sla_rule_id.request_type_id', readonly=True)

    @api.constrains('admin', 'department_id')
    def _constraint_unique_admin_for_department(self):
        for r in self:
            if not r.admin or not r.department_id.id:
                continue
            existed_admin_rule = self.search([('admin', '=', True),
                                              ('department_id', '=', r.department_id.id),
                                              ('id', '!=', r.id)])
            if existed_admin_rule:
                raise ValidationError(_('Đã tồn tại "Quy tắc SLA Admin" cho phòng/ban [%s] %s')
                                      % (r.department_id.code, r.department_id.name))

    def _standard_format(self):
        self.ensure_one()
        if not self.categ_ids.ids or len(self.categ_ids.ids) > 1:
            self.unlink()
            return 1
        return 0

    def unlink(self):
        """
        Prevent user directly delete SLA lines
        User should delete Assignment Rules instead
        @return:
        """
        if not self.env.context.get('action_from_assignment_rule', False):
            raise UserError(_('Cannot delete SLA lines. Please delete Assignment Rules instead!'))
        return super(SLARuleTagLine, self).unlink()

    def write(self, vals):
        """
        Prevent user directly update SLA lines
        @param vals:
        @return:
        """
        if not self.env.context.get('action_from_assignment_rule', False):
            raise UserError(_('Không thể cập nhật các dòng SLA. Vui lòng cập nhật Quy tắc phân công thay thế!'))
        return super(SLARuleTagLine, self).write(vals)

    @api.model
    def create(self, vals):
        """
        Prevent user directly create SLA lines
        @param vals:
        @return:
        """
        if not self.env.context.get('action_from_assignment_rule', False):
            raise UserError(_('Cannot create SLA lines. Please create Assignment Rules instead!'))
        return super(SLARuleTagLine, self).create(vals)


class RequestSLARule(models.Model):
    _inherit = 'request.sla.rule'

    bas_categ_line_id = fields.Many2one('bas.categ.line', required=False)

    def _prepare_sla_tag_line_vals(self, sla_rule, request_type_obj, request_categ_obj, department_obj,
                                   attributes, default_calendar, n_sla, e_sla, admin, active):
        """

        @param sla_rule:
        @param request_type_obj:
        @param request_categ_obj:
        @param department_obj:
        @param attributes:
        @param default_calendar:
        @param n_sla:
        @param e_sla:
        @param active:
        @param admin:
        @return:
        """

        attr_value_ids = attributes and [(6, False, attributes.mapped('attribute_value_id').ids)] or []
        sla_tag_line_vals = {
            'sla_rule_id': sla_rule.id,
            'type_id': request_type_obj.id,
            'categ_ids': [(6, False, request_categ_obj.ids)],
            'department_id': department_obj.id,
            'tag_line_ids': [
                (0, 0, {
                    'default_urgency': '1',
                    'time': 'hour',
                    'compute_time': 'calendar',
                    'sla_calendar_id': default_calendar.id,
                    'limit_time': n_sla,
                    'warn_time': 0,
                }),
                (0, 0, {
                    'default_urgency': '2',
                    'time': 'hour',
                    'compute_time': 'calendar',
                    'sla_calendar_id': default_calendar.id,
                    'limit_time': e_sla,
                    'warn_time': 0,
                })
            ],
            'attr_value_ids': attr_value_ids,
            'active': active,
            'admin': admin
        }
        return sla_tag_line_vals

    @api.model
    def create_or_update_from_import(self, request_type_obj, request_categ_obj, department_obj,
                                     attributes, n_sla, e_sla, admin, active):
        if not request_type_obj or not department_obj:
            return False

        already_exist_domain = [('request_type_id', '=', request_type_obj.id)]
        sla_rule = self.search(already_exist_domain, limit=1)

        # default_calendar = self.env.ref('resource.resource_calendar_std')
        # Default calendar should be company's calendar that configured in `General Settings` menu
        default_calendar = self.env.user.company_id.resource_calendar_id

        if not sla_rule:
            rule_vals = {
                'name': '[{}]{}'.format(request_type_obj.code, request_type_obj.name),
                'code': request_type_obj.code,
                'request_type_id': request_type_obj.id,
                'limit_time': n_sla,
                'warn_time': 0,
                # 'bas_categ_line_id': category_bas_line.id,
                'sla_calendar_id': default_calendar.id,
            }
            sla_rule = self.create(rule_vals)

        sla_rule_tag_vals = self._prepare_sla_tag_line_vals(sla_rule, request_type_obj, request_categ_obj,
                                                            department_obj, attributes, default_calendar,
                                                            n_sla, e_sla, admin, active)
        sla_tag_line = self.env['sla.rule.tag.line'].create(sla_rule_tag_vals)

        return sla_tag_line
