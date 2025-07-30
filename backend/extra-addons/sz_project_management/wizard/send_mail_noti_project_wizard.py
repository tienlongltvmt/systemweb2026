from odoo import api, models, fields, _


class SendMailNotiProjectWizard(models.TransientModel):
    _name = 'send.mail.noti.project.wizard'
    _description = 'Send Mail Noti Project Wizard'

    project_ids = fields.Many2many('project.management')
    type_action = fields.Selection([('active', 'Active'), ('inactive', 'Inactive')])
    count_project = fields.Integer()

    info_project_ids = fields.Many2many('information.project.change.status.wizard',
                                        'information_project_send_mail_noti_wizard_rel')

    @api.model
    def create(self, vals):
        res = super(SendMailNotiProjectWizard, self).create(vals)
        res.push_email_noti_project(res.type_action)
        return res

    def get_project_list_url(self, base_url=False):
        """

        @return:
        """
        if base_url:
            return 'configmasterdata/project'
        frontend_url = self.env['ir.config_parameter'].get_param('web.base.fe_url')
        return f'{frontend_url}/configmasterdata/project'

    def get_email_from_for_notification_mail_wizard(self):
        return self.env['request.request'].get_email_from_for_notification_mail()

    def get_person_in_charge_email_list_wizard(self):
        return self.env['project.management'].get_person_in_charge_email_list()

    def get_list_person_in_charge_for_notify_project_wizard(self):
        return self.env['project.management'].get_list_person_in_charge_for_notify_project()

    def push_email_noti_project(self, action_type):
        if action_type == 'active':
            self.env['bas.push.noti'].action_push_noti(action_type='active_project_management',
                                                       res_id=self.id,
                                                       )
        else:
            self.env['bas.push.noti'].action_push_noti(action_type='inactive_project_management',
                                                       res_id=self.id,
                                                       )

    class InformationProjectChangeStatusWizard(models.TransientModel):
        _name = 'information.project.change.status.wizard'
        _description = 'Information Project Change Status Wizard'

        project_id = fields.Integer()
        project_code = fields.Char()
        project_name = fields.Char()
        project_name_sap = fields.Char()
        project_link = fields.Char()
