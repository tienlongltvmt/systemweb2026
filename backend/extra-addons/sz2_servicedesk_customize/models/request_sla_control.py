# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError, Warning
import collections
import pytz
import calendar
# TODO: Deprecated - Need to remove
#  -- Chỉ đổi trường sla_warn_date => bas_sla_warn_date, sla_limit_date =>  deadline_date


class RequestSlaControl(models.Model):
    _inherit = 'request.sla.control'

    @api.depends('request_id', 'request_id.bas_sla_warn_date', 'request_id.deadline_date')
    def _compute_warn_limit_dates(self):
        # res = super(RequestSlaControl, self)._compute_warn_limit_dates()
        for r in self:
            r.warn_date = r.request_id.bas_sla_warn_date
            r.limit_date = r.request_id.deadline_date
        # return res
