from odoo import models, api, fields, _
from odoo.tools.misc import get_lang
import pytz
import datetime
from odoo.exceptions import ValidationError
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT, DEFAULT_SERVER_TIME_FORMAT

DEFAULT_DATETIME_FORMAT = '%Y-%m-%d %H:%M:%S'
DEFAULT_DATETIME_FORMAT_IN_FE = '%Y-%m-%d %H:%M'
DEFAULT_DATE_FORMAT_IN_FE = 'dd-mm-YYYY'
DEFAULT_TIME_FORMAT_IN_FE = 'HH:mm:ss'


class Lang(models.Model):
    _inherit = 'res.lang'

    def _get_model_action_permissions(self):
        published_action_permissions = super(Lang, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_format_lang': ['sz_user_roles.res_permissions_general_general'],
        })
        return published_action_permissions

    datetime_format = fields.Char(string='Datetime Format', default=DEFAULT_DATETIME_FORMAT_IN_FE)
    date_format_in_fe = fields.Char(string='Date Format in FE', default=DEFAULT_DATE_FORMAT_IN_FE)
    time_format_in_fe = fields.Char(string='Time Format in FE', default=DEFAULT_TIME_FORMAT_IN_FE)

    def get_format_datetime_for_export(self, date, type=False):
        """

        :param date:
        :return:
        """
        lang = get_lang(self.env)
        local = pytz.timezone('Asia/Ho_Chi_Minh')

        if not date:
            return ''

        if not type:
            return date

        if type == 'datetime_format':
            local_date = pytz.utc.localize(date).astimezone(local)
            return local_date.strftime(lang.datetime_format)

        if type == 'date_format':
            return date.strftime(lang.date_format)

        if type == 'time_format':
            return date.strftime(lang.time_format)

    def get_format_datetime_for_api(self, date, type=False):
        """

        :param date:
        :param type:
        :return:
        """
        lang = get_lang(self.env)
        if not date:
            return False

        if not type:
            if isinstance(date, datetime.datetime):
                type = 'datetime_format'
            elif isinstance(date, datetime.date):
                type = 'date_format'

        if type == 'datetime_format':
            return date.strftime(DEFAULT_SERVER_DATETIME_FORMAT)

        if type == 'date_format':
            return date.strftime(DEFAULT_SERVER_DATE_FORMAT)

        if type == 'time_format':
            return date.strftime(DEFAULT_SERVER_TIME_FORMAT)

    def get_format_lang(self):
        self.ensure_one()
        list_format = [{
            'datetime_format': self.datetime_format,
            'date_format': self.date_format_in_fe,
            'time_format': self.time_format_in_fe
        }]

        res = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get list format successfully!'),
            'list_format': list_format,
        }

        return res
