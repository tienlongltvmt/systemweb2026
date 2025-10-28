from odoo import fields, models, api, _

BUTTONS = {
    'approved': {'key': 'approved', 'name': 'Đã phê duyệt'},
    'approve': {'key': 'approve', 'name': 'Phê duyệt'},
    'reject': {'key': 'reject', 'name': 'Từ chối'},
    'rejected': {'key': 'rejected', 'name': 'Đã từ chối'}
}


class DeadlineLog(models.Model):
    _inherit = 'deadline.log'

    request_type = fields.Selection(related='request_id.type', store=True)
    request_name = fields.Char(related='request_id.name_request', store=True)
    request_number = fields.Char(related='request_id.name', store=True)

    def get_list_button(self):
        if self.state == 'offer':
            button_list = ['approve', 'reject']
        elif self.state == 'app':
            button_list = ['approved']
        else:
            button_list = ['rejected']

        return [BUTTONS.get(key, False) for key in button_list]

    def get_data_for_sla_list(self):
        self.ensure_one()
        res = {
            'id': self.id,
            'request_id': self.request_id.id,
            'request_type': self.request_type or '',
            'request_number': self.request_number or '',
            'request_title': self.request_name or '',
            'date': self.recommend_date,
            'user_id': {
                'id': self.user_id.id,
                'name': self.user_id.name,
                'position': {
                    'id': self.user_id.employee_id.job_id.id or 0,
                    'name': self.user_id.employee_id.job_id.name or '',
                    'code': self.user_id.employee_id.job_id.code or '',
                },
                'avatar': self.user_id.get_avatar_url()
            },
            'reason': self.name or '',
            'sla_old': self.request_id.get_sla_format(self.request_sla),
            'deadline_old': self.old_deadline_date or '',
            'sla_new': self.request_id.get_sla_format(self.recommend_sla),
            'deadline_new': self.deadline_date,
            'state': {
                'code': self.state,
                'name': dict(self._fields['state'].selection).get(self.state)
            },
            'buttons': self.get_list_button()
        }
        return res
