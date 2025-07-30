# Created by trananhdung on 11/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class VocAssessment(models.Model):
    _inherit = 'voc.assessment'

    def _action_single_notify(self):
        """

        @return:
        """
        self.ensure_one()
        self.env['bas.push.noti'].action_push_noti('new_assessment', self.id)

    def get_assessment_url(self):
        """

        @return:
        """
        self.ensure_one()
        fe_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url')
        return f'{fe_base_url}/{self.get_assessment_path()}'

    def get_assessment_path(self):
        return f'voc/assessment/{self.id}'

    def get_level_string(self):
        return dict(self._fields['level']._description_selection(self.with_context(lang='vi_VN').env))[self.level]

    def get_email_from_for_notification_mail(self):
        return self.env['request.request'].get_email_from_for_notification_mail()

    def get_user_guide_voc_url(self):
        """

        @return:
        """
        self.ensure_one()
        fe_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url')
        return f'{fe_base_url}/voc/help-rating'

    def get_info_user_support_voc(self):
        info_user_support = self.env['ir.config_parameter'].sudo().get_param('sz_voc.info_user_support_voc')
        return info_user_support


class VocAssessmentDetail(models.Model):
    _inherit = 'voc.assessment.detail'

    good_request_type_ids = fields.Many2many(comodel_name='request.type',
                                             relation='voc_assessment_detail_good_request_type_rel',
                                             column1='assessment_id', column2='request_type_id',
                                             string=_('Good Request Types'))
    bad_request_type_ids = fields.Many2many(comodel_name='request.type',
                                            relation='voc_assessment_detail_bad_request_type_rel',
                                            column1='assessment_id', column2='request_type_id',
                                            string=_('Bad Request Types'))

    def _get_info(self):
        """

        @return:
        """
        info = super(VocAssessmentDetail, self)._get_info()
        info.update({
            'good_request_type_ids': [{'id': rt.id,
                                       'name': rt.name,
                                       'code': rt.code} for rt in self.good_request_type_ids] if self.good_request_type_ids else \
                                     [{'id': rt.id,
                                       'name': rt.name,
                                       'code': rt.code} for rt in self.good_service_ids],
            'bad_request_type_ids': [{'id': rt.id,
                                      'name': rt.name,
                                      'code': rt.code} for rt in self.bad_request_type_ids] if self.bad_request_type_ids else \
                                    [{'id': rt.id,
                                      'name': rt.name,
                                      'code': rt.code} for rt in self.bad_service_ids],
        })
        return info

    # Deprecated
    # def _prepare_answer_vals_from_api(self, data):
    #     """
    #
    #     @param data:
    #     @return:
    #     """
    #     vals = super(VocAssessmentDetail, self)._prepare_answer_vals_from_api(data)
    #
    #     good_request_type_ids = data.get('good_request_type_ids')
    #     if good_request_type_ids is not None:
    #         vals.update(good_request_type_ids=[(6, 0, good_request_type_ids)])
    #
    #     bad_request_type_ids = data.get('bad_request_type_ids')
    #     if bad_request_type_ids is not None:
    #         vals.update(bad_request_type_ids=[(6, 0, bad_request_type_ids)])
    #
    #     return vals


class VocAssessmentHdr(models.Model):
    _inherit = 'voc.assessment.hdr'

    good_request_type_ids = fields.Many2many(comodel_name='request.type',
                                             relation='voc_assessment_hdr_good_request_type_rel',
                                             column1='assessment_id', column2='request_type_id',
                                             string=_('Good Request Types'))
    bad_request_type_ids = fields.Many2many(comodel_name='request.type',
                                            relation='voc_assessment_hdr_bad_request_type_rel',
                                            column1='assessment_id', column2='request_type_id',
                                            string=_('Bad Request Types'))

    def _prepare_assessment_hdr_vals(self, response_department_id, target_department_id, assessments, period):
        """

        @param response_department_id:
        @param target_department_id:
        @param assessments:
        @param period:
        @return:
        """
        vals = super(VocAssessmentHdr, self)._prepare_assessment_hdr_vals(response_department_id, target_department_id, assessments, period)
        vals.update(
            good_request_type_ids=[(6, 0, assessments.good_request_type_ids.ids)],
            bad_request_type_ids=[(6, 0, assessments.bad_request_type_ids.ids)]
        )
        return vals
