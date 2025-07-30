# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class VocConfig(models.AbstractModel):
    _name = 'voc.config'
    _description = 'Voc Config'

    @property
    def category_types(self):
        return [('1', _('Cấp Vùng/Khối/BCN')),
                ('2', _('Cấp ĐVTV thuộc Vùng/Khối')),
                ('3', _('PMU của khối XD'))]

    @property
    def delegate_levels(self):
        return [('1', _('Important Voter')), ('2', _('Voter'))]

    @property
    def assessment_hdr_type(self):
        return [('internal', _('Đánh giá nội bộ')),
                ('cross', _('Đánh giá chéo'))]