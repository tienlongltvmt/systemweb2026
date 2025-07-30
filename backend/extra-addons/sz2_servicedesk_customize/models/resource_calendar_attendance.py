    # -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError
import collections


class ResourceCalendarAttendance(models.Model):
    _inherit = 'resource.calendar.attendance'

    bas_minute = fields.Integer(compute='compute_bas_minute', store=True)
    bas_from_date = fields.Datetime(compute='compute_bas_minute', store=True)

    @api.depends('hour_from', 'hour_to')
    def compute_bas_minute(self):
        def get_hour_minute(time):
            res = list()
            for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                res.append(int(i))
            return res

        for r in self:
            if r.hour_from and r.hour_to:
                r.bas_minute = (datetime(2021,1,1,get_hour_minute(r.hour_to)[0], get_hour_minute(r.hour_to)[1]) - datetime(2021,1,1,get_hour_minute(r.hour_from)[0], get_hour_minute(r.hour_from)[1])).total_seconds() / 60
                r.bas_from_date = datetime(2021,1,1,get_hour_minute(r.hour_from)[0], get_hour_minute(r.hour_from)[1])
            else:
                r.bas_minute = 0
