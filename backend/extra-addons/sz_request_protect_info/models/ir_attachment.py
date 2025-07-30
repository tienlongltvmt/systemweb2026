# Created by trananhdung on 30/01/2023
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class IrAttachment(models.Model):
    _inherit = 'ir.attachment'

    protected = fields.Boolean(string=_('Protected'), default=False)

    def _check_attachment_protected(self):
        """

        @return:
        """
        self.ensure_one()
        if not self.request_id.id:
            return False
        is_protected_request_reason = self.request_id.is_protected_action_reason()
        return is_protected_request_reason and self.protected

    def _get_info(self):
        """

        @return:
        """
        self.ensure_one()
        vals = super(IrAttachment, self)._get_info()
        protected = self._check_attachment_protected()
        attachment_id = None if protected else self.id
        vals.update(id=attachment_id, protected=protected)
        return vals

    def _get_short_info(self):
        vals = super(IrAttachment, self)._get_short_info()
        protected = self._check_attachment_protected()
        attachment_id = None if protected else self.id
        vals.update(id=attachment_id, protected=protected)
        return vals

    def get_info_for_update_protected(self):
        """

        @return:
        """
        attachment_list = []
        for r in self:
            info = r._get_info()
            info.update(public=not r.protected)
            attachment_list.append(info)
        return attachment_list

    def get_safe_preview_document(self):
        """
        Prevent user preview protected attachment file
        @return: 
        """
        self.ensure_one()
        if self._check_attachment_protected():
            raise PermissionError(_('Tệp đính kèm [%s] %s được bảo mật, bạn không thể tải tệp này!')
                                  % (self.id, self.name))
        return super(IrAttachment, self).get_safe_preview_document()
