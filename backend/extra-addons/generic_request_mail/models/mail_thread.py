from odoo import models, api


class MailThread(models.AbstractModel):
    _inherit = 'mail.thread'

    @api.model
    def message_process(self, model, message, custom_values=None,
                        save_original=False, strip_attachments=False,
                        thread_id=None):
        # Overridden to apply request creation template
        # Request creation template used if following conditions met:
        # - models i 'request.request'
        # - there is 'fetchmail_server_id' in context
        # - fetchmail server has request creation template
        # - custom_values not provided
        #
        # Otherway - use standard bechavior
        if model != 'request.request':
            return super(MailThread, self).message_process(
                model, message, custom_values=custom_values,
                save_original=save_original,
                strip_attachments=strip_attachments,
                thread_id=thread_id)
        if not self.env.context.get('default_fetchmail_server_id'):
            return super(MailThread, self).message_process(
                model, message, custom_values=custom_values,
                save_original=save_original,
                strip_attachments=strip_attachments,
                thread_id=thread_id)

        fetchmail_srv = self.env['fetchmail.server'].browse(
            self.env.context.get('default_fetchmail_server_id'))
        request_tmpl = fetchmail_srv.request_creation_template_id
        if request_tmpl and not custom_values:
            custom_values = request_tmpl.prepare_request_data(custom_values)

        return super(MailThread, self).message_process(
            model, message, custom_values=custom_values,
            save_original=save_original,
            strip_attachments=strip_attachments,
            thread_id=thread_id)
