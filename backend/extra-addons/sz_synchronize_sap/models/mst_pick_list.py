from odoo import models, fields


class MstPickList(models.Model):
    _name = 'mst.pick.list'
    _description = 'Data category synchronize from SAP'

    # Khi thêm trường thì cần thêm trường vào config sz_synchronize_sap.s_restriction_properties và sz_synchronize_sap.s_bank_restriction_properties để kéo thêm data từ SAP về
    value = fields.Char(string="", help="label_defaultValue from API SAP")
    value_us = fields.Char(string="", help="label_en_US from API SAP")
    value_localized = fields.Char(string="", help="label_localized from API SAP")
    value_vi = fields.Char(string="", help="label_vi_VN from API SAP")
    external_code = fields.Char(string="", help="externalCode from API SAP")
    option_id = fields.Char(string="", help="optionId from API SAP")
    status = fields.Char(string="", help="status from API SAP")
    type = fields.Char(string="", help="PickListV2_id from API SAP")
    parent_code = fields.Char(string="", help="parentPickListValue from API SAP")

    default_value_vn = fields.Char(string="", help="Uu tien value_vi, Khong co thi lay label_defaultValue tu API SAP")

    def _get_published_model_action(self):
        published_model_action = super(MstPickList, self)._get_published_model_action()
        published_model_action.extend([
            'delete_all'
        ])
        return published_model_action

    def delete_all(self):
        self.env.cr.execute('delete from mst_pick_list')
