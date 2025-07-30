# Created by trananhdung on 12/01/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class BasAttribute(models.Model):
    _inherit = 'bas.attribute'

    is_fund = fields.Boolean(string=_('for Fund Request'), default=False)
    is_fund_advance = fields.Boolean(string=_('for Fund Advance Request'), default=False)

    def _get_dict_values(self, request_type_is_fund):
        """

        @return:
        """
        res = super(BasAttribute, self)._get_dict_values()
        is_required = True if not request_type_is_fund else not self.is_fund
        res.update(is_fund=self.is_fund, is_fund_advance=self.is_fund_advance, is_required=is_required)
        return res
