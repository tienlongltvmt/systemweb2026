from odoo import models, fields
from odoo.tools.translate import _
from odoo.exceptions import AccessError


class RequestStageRoute(models.Model):
    _inherit = "request.stage.route"

    # condition_ids = fields.Many2many(
    #     'generic.condition', string='Conditions',
    #     help="List here conditions that request shouds satisfy "
    #          "to be able to use this route")
    #
    # def _ensure_can_move(self, request):
    #     res = super(RequestStageRoute, self)._ensure_can_move(request)
    #
    #     if not self.condition_ids.check(request):
    #         raise AccessError(
    #             _(
    #                 "This stage change '%s' restricted by route conditions.\n"
    #                 "Request: %s\n"
    #                 "Request Type: %s\n"
    #                 "Request Category: %s\n"
    #             ) % (
    #                 self.display_name,
    #                 request.sudo().display_name,
    #                 request.sudo().type_id.display_name,
    #                 request.sudo().category_id.display_name,
    #             )
    #         )
    #     return res
