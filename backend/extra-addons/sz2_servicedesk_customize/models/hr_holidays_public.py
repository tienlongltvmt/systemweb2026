# Created by trananhdung on 28/04/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class HrHolidayPublic(models.Model):
    _inherit = 'hr.holidays.public'

    @api.model
    def check_holiday_by_date(self, date):
        """
        Check the passed date is public holiday or not
        @param date: date or datetime
        @return: boolean
        """

        year = self.search([('year', '=', date.year)], limit=1)
        holiday = self.env['hr.holidays.public.line'].search([('date', '=', date.strftime('%Y-%m-%d')),
                                                              ('year_id', '=', year.id)])
        return bool(holiday.ids)
