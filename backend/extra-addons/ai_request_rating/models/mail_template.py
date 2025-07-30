import math

from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError
import pytz
import base64
from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from odoo.tools.mail import is_html_empty

from datetime import datetime, timedelta, date
import calendar
from collections import OrderedDict
from odoo.tools.misc import get_lang


class MailTemplate(models.Model):
    _inherit = "mail.template"

    bas_type = fields.Selection(
        selection_add=[('rating_noti', 'Nhắc đánh giá'), ('request_rating_noti', 'Nhắc đánh giá phòng ban')])
