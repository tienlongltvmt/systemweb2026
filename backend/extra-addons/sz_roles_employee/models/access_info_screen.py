# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import UserError
import urllib.request
from PIL import Image
import requests
from io import BytesIO
import base64

DEFAULT_BG_COLOR = 'rgba(120,120,120,1)'
DEFAULT_LABEL_COLOR = 'rgba(255,255,255,1)'


class AccessInfoScreen(models.Model):
    _name = 'access.info.screen'
    _description = 'Access info screen'

    name = fields.Char(string='Name')
    code = fields.Char(string='Screen code')
    field_name = fields.Char(string='Fields name')
    model_id = fields.Many2one('ir.model', string='Model')
    note = fields.Text(string='Note')
    state_ids = fields.One2many('access.info.screen.state', 'parent_id', string='States')
    field_ids = fields.One2many('access.info.screen.field', 'parent_id', string='Fields')
    field_mobile_ids = fields.One2many('access.info.screen.field.mobile', 'parent_id', string='Fields Mobile')
    is_active = fields.Boolean(string='Active', default=True)

    _sql_constraints = [
        ('name_model_code', 'unique (model,code)', "Không thể cấu hình trùng mã code và model !"),
    ]

    # function lấy button theo trạng thái
    def get_buttons(self, permissions, model, code_screen, state_code):
        button_web = []
        button_mobile = []
        if not permissions or permissions is None:
            permissions = []
        if permissions and model and code_screen and state_code:
            # lấy ra danh sách các quyền của nhóm --> con của nó
            info_screen = self.env['access.info.screen'].search(
                [('model_id.model', '=', model), ('code', '=', code_screen), ('is_active', '=', True)])
            if info_screen:
                for state in info_screen.state_ids.filtered(lambda t: t.code == state_code):
                    for button in state.button_ids:
                        if any([pid in button.permission_ids.ids for pid in permissions]) or not button.permission_ids.ids:
                            button_web.append({'name': button.name,
                                         'key': button.key,
                                         'sequence': button.sequence,
                                         'light_mode': {'label_color': button.label_color,
                                                        'bg_color': button.bg_color,
                                                        'border_color': button.border_color},
                                         'dark_mode': {'label_color_dark_mode': button.label_color_dark_mode,
                                                       'bg_color_dark_mode': button.bg_color_dark_mode,
                                                       'border_color_dark_mode': button.border_color_dark_mode}
                                         })
                    for b_m in state.button_mobile_ids:
                        if any([pid in b_m.permission_ids.ids for pid in permissions]) or not b_m.permission_ids.ids:
                            button_mobile.append({'name': b_m.name,
                                         'key': b_m.key,
                                         'sequence': b_m.sequence,
                                         'light_mode': {'label_color': b_m.label_color,
                                                        'bg_color': b_m.bg_color,
                                                        'border_color': b_m.border_color},
                                         'dark_mode': {'label_color_dark_mode': b_m.label_color_dark_mode,
                                                       'bg_color_dark_mode': b_m.bg_color_dark_mode,
                                                       'border_color_dark_mode': b_m.border_color_dark_mode}
                                         })

        return {
            'web': button_web,
            'mobile': button_mobile
        }

    # danh sách trạng thái của chức năng
    def get_states(self, model_name, screen_code):
        """

        @param model_name: string
        @param screen_code: string
        @return:
        """
        data = []
        if model_name and screen_code:
            # lấy ra danh sách các quyền của nhóm --> con của nó
            info_screen = self.env['access.info.screen'].search(
                [('model_id.model', '=', model_name), ('code', '=', screen_code), ('is_active', '=', True)])
            if info_screen:
                for state in info_screen.state_ids:
                    data.append({'name': state.name,
                                 'code': state.code,
                                 'sequence': state.sequence,
                                 'light_mode': {'label_color': state.label_color,
                                                'bg_color': state.bg_color,
                                                'border_color': state.border_color},
                                 'dark_mode': {'label_color_dark_mode': state.label_color_dark_mode,
                                               'bg_color_dark_mode': state.bg_color_dark_mode,
                                               'border_color_dark_mode': state.border_color_dark_mode}
                                 })

        return data

    def get_fields(self, permissions, model, code_screen):
        fields_web = []
        fields_mobile = []
        if not permissions or permissions is None:
            permissions = []

        if model and code_screen:
            # lấy ra danh sách các quyền của nhóm --> con của nó
            info_screen = self.env['access.info.screen'].search(
                [('model_id.model', '=', model), ('code', '=', code_screen), ('is_active', '=', True)])
            if info_screen:

                for field in info_screen.field_ids:
                    if any([pid in field.permission_ids.ids for pid in permissions]) or not field.permission_ids.ids:
                        fields_web.append({
                            'name': field.name,
                            'key': field.key,
                            'readonly': field.readonly,
                            'invisible': field.invisible,
                        })
                for field in info_screen.field_mobile_ids:
                    if any([field in field.permission_ids.ids for pid in permissions]) or not field.permission_ids.ids:
                        fields_mobile.append({
                            'name': field.name,
                            'key': field.key,
                            'readonly': field.readonly,
                            'invisible': field.invisible,
                        })
        return {
            'web': fields_web,
            'mobile': fields_mobile
        }

    def load_data(self):
        self.onchange_model_field_name()
        # self.onchange_model()

    # @api.onchange('model_id', 'field_name')
    def onchange_model_field_name(self):
        if self.model_id and self.field_name:
            self.state_ids = False
            # đẩy dữ liệu chi tiết trạng thái
            # xử lý cho 2 loại fields Many2one và Selection
            state_ids = []
            fields_name = []
            for f in self.model_id.field_id:
                fields_name.append(f.name)
            if self.field_name.strip() not in fields_name:
                raise UserError('Trường dữ liệu không có trong model')

            if 'stage_id' == self.field_name.strip():
                stages = self.env['request.stage'].search([], order='sequence')
                for stage in stages:
                    state_ids.append(
                        (False, 0, {'name': stage.name,
                                    'code': stage.code,
                                    'sequence': stage.sequence
                                    }))
            else:
                states = self.env['ir.model.fields.selection'].search(
                    [('field_id.name', '=', 'state'), ('field_id.model', '=', self.model_id.model)])
                for state in states:
                    state_ids.append(
                        (False, 0, {'name': state.value,
                                    'code': state.name,
                                    'sequence': state.sequence
                                    }))
            if len(state_ids) >= 1:
                self.state_ids = state_ids
            else:
                self.state_ids = False
        else:
            self.state_ids = False


class AccessInfoScreenState(models.Model):
    _name = 'access.info.screen.state'
    _description = 'Access info screen state'

    parent_id = fields.Many2one('access.info.screen', ondelete='cascade')
    model_name = fields.Char(related='parent_id.model_id.model')
    name = fields.Char(string='Name')
    code = fields.Char(string='Code')
    sequence = fields.Char(string='sequence')
    button_ids = fields.One2many('access.info.screen.state.button', 'parent_id', string='Buttons')
    button_mobile_ids = fields.One2many('access.info.screen.state.button.mobile', 'parent_id', string='Buttons Mobile')
    bg_color = fields.Char(default=DEFAULT_BG_COLOR, string="Backgroung Color")
    label_color = fields.Char(default=DEFAULT_LABEL_COLOR)
    border_color = fields.Char(default=DEFAULT_LABEL_COLOR)
    bg_color_dark_mode = fields.Char(default=DEFAULT_BG_COLOR, string="Backgroung Color Dark Mode")
    label_color_dark_mode = fields.Char(default=DEFAULT_LABEL_COLOR)
    border_color_dark_mode = fields.Char(default=DEFAULT_LABEL_COLOR)
    is_active = fields.Boolean(string='Active', default=True)

    _sql_constraints = [
        ('name_stage', 'unique (parent_id,code)', "Không được cấu hình trùng trạng thái !"),
    ]


class AccessInfoScreenStateButton(models.Model):
    _name = 'access.info.screen.state.button'
    _description = 'Access info screen detail button'

    parent_id = fields.Many2one('access.info.screen.state', ondelete='cascade')
    button_id = fields.Many2one('model.button', string='Button', ondelete='cascade')
    name = fields.Char(string='Name', related='button_id.name')
    key = fields.Char(string='Key', related='button_id.key')
    sequence = fields.Integer(string='Sequence', related='button_id.sequence')
    group_ids = fields.Many2many('res.groups', 'access_info_screen_detail_button_res_groups_rel', 'screen_detail_id',
                                 'group_id', string='Nhóm quyền')
    permission_ids = fields.Many2many('res.permissions', 'access_info_screen_detail_button_res_permission_rel', 'screen_detail_button_id', 'permission_id',
                                 string='Permissions')

    bg_color = fields.Char(default=DEFAULT_BG_COLOR, string="Backgroung Color")
    label_color = fields.Char(default=DEFAULT_LABEL_COLOR)
    border_color = fields.Char(default=DEFAULT_LABEL_COLOR)
    bg_color_dark_mode = fields.Char(default=DEFAULT_BG_COLOR, string="Backgroung Color Dark Mode")
    label_color_dark_mode = fields.Char(default=DEFAULT_LABEL_COLOR)
    border_color_dark_mode = fields.Char(default=DEFAULT_LABEL_COLOR)
    is_active = fields.Boolean(string='Active', default=True)

    _sql_constraints = [
        ('name_button', 'unique (parent_id,key)', "Không được cấu hình trùng button !"),
    ]

class AccessInfoScreenStateButtonMobile(models.Model):
    _name = 'access.info.screen.state.button.mobile'
    _description = 'Access info screen detail button mobile'

    parent_id = fields.Many2one('access.info.screen.state', ondelete='cascade')
    button_id = fields.Many2one('model.button', string='Button', ondelete='cascade')
    name = fields.Char(string='Name', related='button_id.name')
    key = fields.Char(string='Key', related='button_id.key')
    sequence = fields.Integer(string='Sequence', related='button_id.sequence')
    group_ids = fields.Many2many('res.groups', 'access_info_screen_detail_button_mobile_res_groups_rel', 'screen_detail_id',
                                 'group_id', string='Nhóm quyền')
    permission_ids = fields.Many2many('res.permissions', 'access_info_screen_detail_button_mobile_res_permission_rel', 'screen_detail_mobile_id', 'permission_id',
                                 string='Permissions')

    bg_color = fields.Char(default=DEFAULT_BG_COLOR, string="Backgroung Color")
    label_color = fields.Char(default=DEFAULT_LABEL_COLOR)
    border_color = fields.Char(default=DEFAULT_LABEL_COLOR)
    bg_color_dark_mode = fields.Char(default=DEFAULT_BG_COLOR, string="Backgroung Color Dark Mode")
    label_color_dark_mode = fields.Char(default=DEFAULT_LABEL_COLOR)
    border_color_dark_mode = fields.Char(default=DEFAULT_LABEL_COLOR)
    is_active = fields.Boolean(string='Active', default=True)

    _sql_constraints = [
        ('name_button', 'unique (parent_id,key)', "Không được cấu hình trùng button !"),
    ]


# thêm phân quyền theo từng fields dữ liệu của models
class AccessInfoScreenField(models.Model):
    _name = 'access.info.screen.field'
    _description = 'Access info screen field'
    _order = 'sequence'

    parent_id = fields.Many2one('access.info.screen', ondelete='cascade')
    sequence = fields.Integer(default=1, string=_('Sequence'))
    # field_id = fields.Many2one('ir.model.fields', string='Field')
    name = fields.Char(string='Name')
    key = fields.Char(string='Key')
    readonly = fields.Boolean(string='Readonly', default=False)
    invisible = fields.Boolean(string='Invisible', default=False)
    group_ids = fields.Many2many('res.groups', 'access_info_screen_field_res_groups_rel', 'screen_field_id', 'group_id',
                                 string='Nhóm quyền')
    permission_ids = fields.Many2many('res.permissions', 'access_info_screen_field_res_permission_rel', 'screen_field_id', 'permission_id',
                                 string='Permissions')
    is_active = fields.Boolean(string='Active', default=True)

# thêm phân quyền theo từng fields dữ liệu của models
class AccessInfoScreenFieldMobile(models.Model):
    _name = 'access.info.screen.field.mobile'
    _description = 'Access info screen field.mobile'

    parent_id = fields.Many2one('access.info.screen', ondelete='cascade')
    # field_id = fields.Many2one('ir.model.fields', string='Field')
    name = fields.Char(string='Name')
    key = fields.Char(string='Key')
    readonly = fields.Boolean(string='Readonly', default=False)
    invisible = fields.Boolean(string='Invisible', default=False)
    group_ids = fields.Many2many('res.groups', 'access_info_screen_field_mobile_res_groups_rel', 'screen_field_id', 'group_id',
                                 string='Nhóm quyền')
    permission_ids = fields.Many2many('res.permissions', 'access_info_screen_field_mobile_res_permission_rel', 'screen_field_mobile_id', 'permission_id',
                                 string='Permissions')
    is_active = fields.Boolean(string='Active', default=True)
