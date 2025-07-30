import logging

from odoo import models, fields, api, exceptions, _

_logger = logging.getLogger(__name__)


class GenericWizardAssign(models.TransientModel):
    _name = 'generic.wizard.assign'
    _description = 'Generic Wizard: Assign'

    def _default_user_id(self):
        return self.env.user

    assign_model_id = fields.Many2one(
        'generic.assign.policy.model', readonly=True)
    assign_model = fields.Char(readonly=True)
    assign_type = fields.Selection(
        [('user', 'User'),
         ('policy', 'Policy')],
        'Type',
        required=True, default='user')
    assign_user_id = fields.Many2one(
        'res.users', 'User', default=_default_user_id)
    assign_policy_id = fields.Many2one('generic.assign.policy', 'Policy')
    assign_comment = fields.Text('Comment')

    @api.model
    def default_get(self, fields_list):
        default = super(GenericWizardAssign, self).default_get(fields_list)
        context = self.env.context
        default_assign_model = context.get('default_assign_model', False)
        default_assign_model_id = context.get('default_assign_model_id', False)
        if (default_assign_model is not False and
                default_assign_model_id is False):
            model = self.env['ir.model'].search(
                [('model', '=', default_assign_model)])
            assign_model_id = model.assignment_model_ids
            default.update({'assign_model_id': assign_model_id.id})
        return default

    def do_assign(self):
        self.ensure_one()
        AssignModel = self.env[self.assign_model]
        assign_obj_ids = self.env.context.get('default_assign_object_ids', [])
        for assign_obj_id in assign_obj_ids:
            assign_obj = AssignModel.with_context(
                assign_comment=self.assign_comment).browse(assign_obj_id)
            if self.assign_type == 'user':
                field_name = 'user_id'
                if self.assign_model == 'request.request':
                    if self.env.context.get('default_department_reasign', False):
                        assign_obj.write({field_name: self.assign_user_id.id, 'assign_department': self.env.context.get('default_department_reasign', False)})
                    elif self.assign_user_id.id not in assign_obj.assign_department.member_ids.ids:
                        assign_obj.write({field_name: self.assign_user_id.id, 'assign_department': self.assign_user_id.department_id.id})
                    else:
                        assign_obj.write({field_name: self.assign_user_id.id})
                else:
                    assign_obj.write({field_name: self.assign_user_id.id})
            elif self.assign_type == 'policy':
                self.assign_policy_id.do_assign(assign_obj)
            else:
                raise exceptions.UserError(_('Wrong assign type selected'))

            if self.assign_comment and hasattr(assign_obj, 'message_post'):
                assign_obj.message_post(body=self.assign_comment)
        return True
