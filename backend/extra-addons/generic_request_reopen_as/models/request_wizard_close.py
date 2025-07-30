from odoo import models, fields, api


class RequestWizardClose(models.TransientModel):
    _inherit = 'request.wizard.close'

    reopen = fields.Boolean(compute='_compute_reopen', readonly=True)
    new_request_type_id = fields.Many2one(
        'request.type', string='New type', ondelete='cascade')
    new_request_category_id = fields.Many2one(
        'request.category', string='New category', ondelete='cascade')
    new_request_text = fields.Html()

    @api.depends('close_route_id.reopen_as_type_ids')
    def _compute_reopen(self):
        for rec in self:
            rec.reopen = bool(rec.close_route_id.reopen_as_type_ids)

    @api.onchange('request_id')
    def onchange_request_id_new_request_text(self):
        """
            Set default new_request_text
        """
        for rec in self:
            if not rec.new_request_text:
                rec.new_request_text = rec.request_id.request_text

    @api.onchange('close_route_id')
    def onchange_close_route_id_new_req_type(self):
        """
            Clears out new_request_type_id field.
            Returns domain for new_request_type_id field.
        """
        self.ensure_one()
        self.new_request_type_id = None
        res = {'domain': {'new_request_type_id': []}}
        if self.close_route_id:
            res['domain'] = {
                'new_request_type_id': [
                    ('id', 'in', tuple(
                        self.close_route_id.reopen_as_type_ids.ids))
                ]
            }
        return res

    @api.onchange('new_request_type_id')
    def onchange_new_request_type_id(self):
        """
            Clears out new_request_category_id field.
            Returns domain for new_request_category_id field.
        """
        self.ensure_one()
        self.new_request_category_id = None
        res = {'domain': {'new_request_category_id': []}}
        if self.new_request_type_id:
            res['domain'] = {
                'new_request_category_id': [
                    ('id', 'in', tuple(
                        self.new_request_type_id.category_ids.ids))]}
        return res

    def _reopen_prepare_data(self):
        return {
            'type_id': self.new_request_type_id.id,
            'category_id': self.new_request_category_id.id,
            'request_text': self.new_request_text,
            'parent_id': self.request_id.id,
            'author_id': self.request_id.author_id.id,
            'partner_id': self.request_id.partner_id.id,
        }

    def action_close_request(self):
        # Close current request
        res = super(RequestWizardClose, self).action_close_request()

        if self.reopen:
            # And create new request if it is required
            new_request = self.request_id.copy(self._reopen_prepare_data())
            action = self.env['generic.mixin.get.action'].get_action_by_xmlid(
                'generic_request.action_request_window',
                domain=[('id', '=', new_request.id)])
            action['res_id'] = new_request.id

            # Display only form view
            action['views'] = [v for v in action['views'] if v[1] == 'form']
            return action

        return res
