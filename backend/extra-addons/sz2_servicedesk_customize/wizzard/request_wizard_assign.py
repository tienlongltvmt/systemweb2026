from odoo import models, fields
from datetime import timedelta
import collections


class GenericWizardAssign(models.TransientModel):
    _inherit = 'generic.wizard.assign'

    def do_assign(self):
        request_assignment_obj = self.env['request.assignment']
        context = self.env.context
        assign_obj_ids = self.env.context.get('default_assign_object_ids', [])
        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        if context.get('default_assign_model', False) == 'request.request':
            for r in self:
                request_ids = self.env['request.request'].browse(assign_obj_ids)
                request_ids.write({'reassign_from_user_id': self.env.user.id})
                if r.assign_type == 'user':
                    for request in request_ids:
                        val = {
                            'user_id': request.user_id.id or self.env.user.id,
                            'recipient_id': r.assign_user_id.id,
                            'old_assignee_id': request.user_id.id,
                            'reason': r.assign_comment,
                            'request_id': request.id,
                            'type': 'reassign',
                        }
                        if context.get('from_refuse', False):
                            val['type'] = 'refuse'
                        request_assignment_obj.create(val)

                        if request.flag_reject:
                            # case tu choi khi lan dau nhan task
                            bas_from_date = fields.Datetime.now()
                            deadline_date = False
                            if request.parent_id:
                                tag_line_ids = request.type_id.sla_rule_ids.mapped('line_ids').filtered(
                                    lambda l: l.department_id == request.assign_department and l.stage_id == request.parent_stage_id and compare(
                                        l.attr_value_ids.ids, request.attribute_value_ids.ids) and request.category_id.id in l.categ_ids.ids)
                            else:
                                tag_line_ids = request.type_id.sla_rule_ids.mapped('line_ids').filtered(
                                    lambda l: l.department_id == request.assign_department and compare(l.attr_value_ids.ids,
                                                                                                 request.attribute_value_ids.ids) and request.category_id.id in l.categ_ids.ids)
                            if tag_line_ids:
                                if request.attribute_value_ids:
                                    tag_line_ids = tag_line_ids.filtered(lambda l: compare(l.attr_value_ids.ids, request.attribute_value_ids.ids))
                                else:
                                    tag_line_ids = tag_line_ids.filtered(lambda l: not l.attr_value_ids)
                                if tag_line_ids:
                                    tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(
                                        lambda l: l.default_urgency == request.default_urgency or l.default_urgency == '0')
                                    if tag_line_ids:
                                        tag_line_id = tag_line_ids[0]
                                        deadline_date = tag_line_id._get_deadline_date(bas_from_date + timedelta(hours=diff_hour))
                            if deadline_date:
                                request.write({
                                    'stage_id': request.old_stage_active.id,
                                    'bas_from_date': bas_from_date,
                                    'deadline_date': deadline_date - timedelta(hours=diff_hour),
                                    })
                            else:
                                request.write({
                                    'stage_id': request.old_stage_active.id,
                                    'bas_from_date': bas_from_date,
                                })

        return super(GenericWizardAssign, self).do_assign()
