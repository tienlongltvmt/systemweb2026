from odoo import models, fields


class RequestCategory(models.Model):
    _inherit = "request.category"

    # Request category has no websitepublish url yet, so we just need
    # website_published field, thus implement it in explicit way here insetead
    # of inheriting from "website.published.mixin"
    website_published = fields.Boolean(
        'Visible in Website', copy=False)  # TODO: Deprecated - need to remove
    website_ids = fields.Many2many('website')  # TODO: Deprecated - need to remove

    def website_publish_button(self):
        for rec in self:
            rec.website_published = not rec.website_published
        return True
