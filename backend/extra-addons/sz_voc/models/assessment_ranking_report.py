# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
import json
import xlsxwriter
from io import BytesIO


class VocAssessmentRankingReport(models.Model):
    _inherit = 'voc.assessment.ranking'

    def get_comparison_for_assessment_ranking(self, period, compare_period, type, gr_ranking=False, limit=20,
                                              offset=1):
        """
            @param period_id: VocPeriod(models.Model)
            @param compare_period_id: VocPeriod(models.Model)
            @param gr_ranking: VocRankingGroup(models.Model)
            @return:
        """
        # Get list of Hdr
        dict_period_ranking = self.get_assessment_ranking_line(period=period, type=type, gr_ranking=gr_ranking,
                                                               limit=limit, offset=offset)
        dict_compare_period_ranking = self.get_assessment_ranking_line(period=compare_period, type=type, gr_ranking=gr_ranking,
                                                                       limit=limit, offset=offset)
        # Combine with comparative period data
        if dict_compare_period_ranking:
            for k, v in dict_compare_period_ranking.items():
                if k in dict_period_ranking and not v['no_ranking_line']:
                    dict_period_ranking[k].update({
                        'comparison_average': v['average'],
                        'comparison_ranking': v['ranking'],
                        'comparison_quality': v['quality'],
                        'comparison_performance': v['performance'],
                        'comparison_attitude': v['attitude']
                    })
                    if not dict_period_ranking[k]['no_ranking_line']:
                        sub_ranking = dict_period_ranking[k]['ranking'] - v['ranking']
                        dict_period_ranking[k].update({
                            'sub_average': dict_period_ranking[k]['average'] - v['average'],
                            'sub_ranking': sub_ranking if isinstance(sub_ranking, (int, float)) else '-',
                            'sub_quality': dict_period_ranking[k]['quality'] - v['quality'],
                            'sub_performance': dict_period_ranking[k]['performance'] - v['performance'],
                            'sub_attitude': dict_period_ranking[k]['attitude'] - v['attitude']
                        })
        
        return dict_period_ranking

    def get_assessment_ranking_line(self, period, type, gr_ranking=False, limit=20, offset=1):
        """
            @param period_id: VocPeriod(models.Model)
            @param gr_ranking: VocRankingGroup(models.Model)
            @param type: all/internal/cross
            @return:
        """
        dict_ranking = {}
        # synthesis report
        if type == 'all':
            str_sql, params = self._generate_sql_for_ranking_all(period, gr_ranking)
        else:
            # type = cross/internal
            str_sql, params = self._generate_sql_for_ranking(period, gr_ranking, type)
        if isinstance(limit, int) and isinstance(offset, int):
            str_sql += """ 
                LIMIT %s 
                OFFSET %s
            """
            params += (limit, offset)
        self.env.cr.execute(str_sql, params)
        for d in self.env.cr.dictfetchall():
            department_full_name = d['department_full_name']
            if(department_full_name is not None):
                    # Split the string by '/'
                    parts = department_full_name.split('/')

                    # Check if there are at least three parts (first, second, and last elements)
                    if len(parts) >= 2:
                        # Extract the first, second, and last elements
                        second_element = parts[1]
                        last_element = parts[-1]

                        # Combine them using '_'
                        department_full_name = f"{second_element}"
                        
            dict_ranking[d['department_code']] = {
                'ranking_group': d['ranking_group'],
                'ranking': d['ranking'] if not d['no_ranking_line'] else '-',
                'average': d['average'] if not d['no_ranking_line'] else '-',
                'quality': d['quality'] if not d['no_ranking_line'] else '-',
                'performance': d['performance'] if not d['no_ranking_line'] else '-',
                'attitude': d['attitude'] if not d['no_ranking_line'] else '-',
                'department_id': {
                    'id': d['department_id'],
                    'name': d['department_name'],
                    'code': d['department_code'],
                    'full_name': department_full_name
                },
                # internal data
                'internal': {},
                # internal data
                'cross': {},
                # Comparative period
                'comparison_average': '-',
                'comparison_ranking': '-',
                'comparison_quality': '-',
                'comparison_performance': '-',
                'comparison_attitude': '-',
                # subtract between period and comparative period
                'sub_average': '-',
                'sub_ranking': '-',
                'sub_quality': '-',
                'sub_performance': '-',
                'sub_attitude': '-',
                # to check whether it have ranking line records or not
                'no_ranking_line': d['no_ranking_line'],
                'number_response_department': d['number_response_department'],
                'number_detail_assessment': d['number_detail_assessment']
            }
        return dict_ranking

    def _generate_sql_for_ranking_all(self, period, gr_ranking):
        """
            @param period_id: VocPeriod(models.Model)
            @param gr_ranking: VocRankingGroup(models.Model)
            @return: SQL: str, Params: ()
        """
        ranking_group_clause = ''
        params = ()
        if gr_ranking:
            ranking_group_clause = ' AND r.ranking_group_id = %s'
            params = (gr_ranking.id,)
        str_sql = """
            SELECT dept.id AS department_id, dept.name AS department_name, dept.code AS department_code,
                dept.complete_name_org_4                             as department_full_name,
                COALESCE(r_group.name, '')                           AS ranking_group,
                ROUND(COALESCE(r.score_average, 0)::NUMERIC, 2)      AS average,
                ROUND(COALESCE(r.ranking_by_group, 0)::NUMERIC, 2)   AS ranking,
                ROUND(COALESCE(r.score_quality, 0)::NUMERIC, 2)      AS quality,
                ROUND(COALESCE(r.score_performance, 0)::NUMERIC, 2)  AS performance,
                ROUND(COALESCE(r.score_attitude, 0)::NUMERIC, 2)     AS attitude,
                FALSE                                                AS no_ranking_line,
                vad.number_response_department						 AS number_response_department,
                vad.number_detail_assessment						 AS number_detail_assessment
            FROM voc_assessment_ranking r
            JOIN hr_department dept ON dept.id=r.department_id
            LEFT JOIN voc_ranking_group r_group ON r.ranking_group_id=r_group.id
            LEFT JOIN (
                SELECT target_department_id, 
                    COUNT(*)                               AS number_detail_assessment, 
                    COUNT(DISTINCT response_department_id) AS number_response_department  
                FROM voc_assessment_detail 
                WHERE period_id = %s
                group by target_department_id
            ) vad ON vad.target_department_id = dept.id
            WHERE r.period_id = %s  
        """ + ranking_group_clause + " ORDER BY r_group.name asc, ranking" 
        params = (period.id, period.id,) + params
        return str_sql, params

    def _generate_sql_for_ranking(self, period, gr_ranking, type):
        """
            @param period_id: VocPeriod(models.Model)
            @param gr_ranking: VocRankingGroup(models.Model)
            @return: SQL: str, Params: ()
        """
        ranking_group_clause = ''
        params = ()
        if gr_ranking:
            ranking_group_clause = ' AND r.ranking_group_id = %s'
            params = (gr_ranking.id,)
        str_sql = """
                SELECT 
                    qr.department_id, 
                    qr.department_name, 
                    qr.department_code, 
                    qr.department_full_name, 
                    qr.attitude, 
                    qr.no_ranking_line, 
                    qr.number_response_department, 
                    qr.number_detail_assessment, 
                    qr.ranking_group, 
                    qr.quality,
                    qr.performance,
                    qr.average, 
                    RANK() OVER (
                        PARTITION BY qr.ranking_group 
                        ORDER BY 
                        qr.average DESC
                    ) AS ranking 
                FROM 
                (
                SELECT dept.id AS department_id, dept.name AS department_name, dept.code AS department_code,
                    dept.complete_name_org_4                                       AS department_full_name,
                    COALESCE(r_group.name, '')                                     AS ranking_group,
                    ROUND(COALESCE(r_line.score_average, 0)::NUMERIC, 2)           AS average,
                    ROUND(COALESCE(r_line.score_quality, 0)::NUMERIC, 2)           AS quality,
                    ROUND(COALESCE(r_line.score_performance, 0)::NUMERIC, 2)       AS performance,
                    ROUND(COALESCE(r_line.score_attitude, 0)::NUMERIC, 2)          AS attitude,
                    (CASE WHEN r_line.id IS NULL THEN TRUE ELSE FALSE END)         AS no_ranking_line,
                    vad.number_response_department						           AS number_response_department,
                    vad.number_detail_assessment						           AS number_detail_assessment
                FROM voc_assessment_ranking r
                LEFT JOIN voc_assessment_ranking_line r_line ON r.id=r_line.ranking_id AND r_line.type=%s
                JOIN hr_department dept ON dept.id=r.department_id
                LEFT JOIN voc_ranking_group r_group ON r.ranking_group_id=r_group.id
                LEFT JOIN (
                    SELECT target_department_id, 
                        COUNT(*)                               AS number_detail_assessment, 
                        COUNT(DISTINCT response_department_id) AS number_response_department  
                    FROM voc_assessment_detail 
                    WHERE period_id = %s
                    group by target_department_id
                ) vad ON vad.target_department_id = dept.id
                WHERE r.period_id = %s  
        """ + ranking_group_clause + " ORDER BY r_group.name asc) qr"
        params = (type, period.id, period.id) + params
        return str_sql, params

    # Export excel
    def _validation_domain_for_export_comparison(self, filter_conditions=None):
        """
        @param filter_conditions:
        @return:
            period: VocPeriod(models.Model)
            compare_period: VocPeriod(models.Model)
        """

        if filter_conditions is None:
            filter_conditions = {}

        if 'period_id' not in filter_conditions \
                or 'compare_period_id' not in filter_conditions:
            raise ValueError(_('Missing parameters period_id/compare_period_id.'))
        period_id = filter_conditions.get('period_id', '')
        compare_period_id = filter_conditions.get('compare_period_id', '')
        if not isinstance(period_id, int) \
                or not isinstance(compare_period_id, int):
            raise ValueError(_('Parameters period_id/compare_period_id must be int!'))
        period = self.env['voc.ass_period'].search([('id', '=', period_id)])
        if not period:
            raise ValueError(_('Period does not exist!'))
        compare_period = self.env['voc.ass_period'].search([('id', '=', compare_period_id)])
        if not compare_period:
            raise ValueError(_('Comparative Period does not exist!'))
        return period, compare_period

    def export_assessment_comparison(self, **kwargs):
        """
            To export comparison data between two assessment periods
        @param kwargs:
        @return:
        """

        filter_condition = json.loads(kwargs.get('params', '{}')).get('filter_conditions', {})
        # filter_condition = {
        #     'period_id': 10,
        #     'compare_period_id': 19
        # }
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
        if not isinstance(filter_condition, dict):
            filter_condition = {}
        # Validation domain and return periods if valid
        period_id, compare_period_id = self._validation_domain_for_export_comparison(filter_condition)
        # Get assessment data and format data
        assessments = self.get_comparison_for_assessment_ranking(
            period=period_id, compare_period=compare_period_id, type='all', limit='ALL')
        # Get internal assessment
        internal_assessments = self.get_comparison_for_assessment_ranking(
            period=period_id, compare_period=compare_period_id, type='internal', limit='ALL')
        # Get cross assessment
        cross_assessments = self.get_comparison_for_assessment_ranking(
            period=period_id, compare_period=compare_period_id, type='cross', limit='ALL')
        for k, v in assessments.items():
            if k in internal_assessments:
                assessments[k].update({'internal': internal_assessments[k]})
            if k in cross_assessments:
                assessments[k].update({'cross': cross_assessments[k]})
        # Create file excel
        file = self._create_export_excel_file(assessments)
        file_name = "Báo cáo điểm VOC kỳ {} và kỳ {}.xlsx".format(
            period_id.name, compare_period_id.name
        )
        return file.read(), file_name

    def _create_export_excel_file(self, data):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self._get_excel_word_style(workbook)
        self._fill_data_into_file(data, sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def _fill_data_into_file(self, data, sheet, style_dict):
        """
            To fill data into Excel file
        @param kwargs:
        @return:
        """
        sheet.fit_to_pages(1, 0)
        row_index = 0
        sheet.set_row(row_index, 30)
        sheet.set_row(row_index + 1, 70)
        sheet.set_row(row_index + 2, 75)

        # Header
        self._set_header(sheet, style_dict, row_index)
        row_index += 3
        self._set_body(sheet, style_dict, data, row_index)
        return True

    def _set_header(self, sheet, style_dict, row_index):
        """
            @param sheet: WorkBook.WorkSheet
            @param style_dict: {workbook.add_format}
            @param row_index: current row
            @return:
        """
        sheet.merge_range(row_index, 6, row_index, 20, 'I. ĐÁNH GIÁ TỔNG (BAO GỒM ĐÁNH GIÁ NỘI BỘ & ĐÁNH CHÉO)',
                          style_dict['style_header_lv_1'])
        sheet.merge_range(row_index, 22, row_index, 36, 'II. ĐÁNH GIÁ CHÉO',
                          style_dict['style_header_lv_1'])
        sheet.merge_range(row_index, 38, row_index, 54,
                          'III. ĐIỂM ĐÁNH GIÁ NỘI BỘ',
                          style_dict['style_header_lv_1'])

        row_index += 1
        # I. ĐÁNH GIÁ TỔNG (BAO GỒM ĐÁNH GIÁ NỘI BỘ & ĐÁNH CHÉO
        sheet.merge_range(row_index, 6, row_index, 10,
                          "ĐIỂM ĐÁNH GIÁ TỔNG - Kỳ hiện tại "
                          "(Điểm trung bình của Điểm đánh giá nội bộ & Điểm đánh giá chéo)",
                          style_dict['style_header_lv_2'])
        sheet.merge_range(row_index, 11, row_index, 15,
                          "ĐIỂM ĐÁNH GIÁ TỔNG - kỳ trước",
                          style_dict['style_header_lv_2'])
        sheet.merge_range(row_index, 16, row_index, 20,
                          "CHÊNH LỆCH SO VỚI KỲ TRƯỚC",
                          style_dict['style_header_lv_2'])
        # II. ĐÁNH GIÁ CHÉO
        sheet.merge_range(row_index, 22, row_index, 26,
                          "ĐIỂM ĐÁNH GIÁ CHÉO:"
                          "Điểm đánh giá qua lại với ngành dọc và đánh giá giữa "
                          "ĐVTV khác Vùng/Khối theo địa bàn Vùng (các nguyên tắc còn lại)",
                          style_dict['style_header_lv_2'])
        sheet.merge_range(row_index, 27, row_index, 31,
                          "ĐIỂM ĐÁNH GIÁ CHÉO - kỳ trước",
                          style_dict['style_header_lv_2'])
        sheet.merge_range(row_index, 32, row_index, 36,
                          "CHÊNH LỆCH SO VỚI KỲ TRƯỚC",
                          style_dict['style_header_lv_2'])
        # III. ĐIỂM ĐÁNH GIÁ NỘI BỘ
        sheet.merge_range(row_index, 38, row_index, 42,
                          "ĐIỂM ĐÁNH GIÁ NỘI BỘ - Kỳ hiện tại "
                          "Điểm đánh giá qua lại giữa các ĐV trong cấp: "
                          "Tập đoàn, cấp các ĐVTV trong nội bộ Vùng/Khối (nguyên tắc 1)",
                          style_dict['style_header_lv_2'])
        sheet.merge_range(row_index, 43, row_index, 47,
                         "ĐIỂM ĐÁNH GIÁ NỘI BỘ - kỳ trước",
                          style_dict['style_header_lv_2'])
        sheet.merge_range(row_index, 48, row_index, 52,
                          "CHÊNH LỆCH SO VỚI KỲ TRƯỚC",
                          style_dict['style_header_lv_2'])
        row_index += 1
        sheet.set_column(0, 0, 10)
        sheet.set_column(1, 1, 13)
        sheet.set_column(2, 2, 65)
        sheet.write(row_index, 0, 'STT', style_dict['style_header_lv_3'])
        sheet.write(row_index, 1, 'Mã Đơn vị', style_dict['style_header_lv_3'])
        sheet.write(row_index, 2, 'Tên Đơn vị (tên đầy đủ)', style_dict['style_header_lv_3'])
        sheet.write(row_index, 3, 'Tên Đơn vị', style_dict['style_header_lv_3'])
        sheet.write(row_index, 4, 'Số lượng Đơn vị đánh giá', style_dict['style_header_lv_3'])
        sheet.write(row_index, 5, 'Số lượng phiếu đánh giá nhận được', style_dict['style_header_lv_3'])
        label_header = ["Trung bình Điểm VoC", "Xếp hạng", "Chất lượng", "Tốc độ", "Thái độ", "Trung bình Điểm VoC", "Xếp hạng",
                        "Chất lượng", "Tốc độ", "Thái độ", "Trung bình Điểm VoC", "Xếp hạng", "Chất lượng", "Tốc độ", "Thái độ"]
        sheet.set_column(16, 16, 3)
        sheet.set_column(30, 30, 3)
        for i in [6, 22, 38]:
            for lh in range(0, len(label_header)):
                sheet.set_column(i + lh, i + lh, 10)
                sheet.write(row_index, i + lh, label_header[lh], style_dict['style_header_lv_3'])

    def _set_body(self, sheet, style_dict, data, row_index):
        """
            @param sheet: WorkBook.WorkSheet
            @param style_dict: {workbook.add_format}
            @param data: list ranking assess [{..., 'cross': [{...}], 'internal': [{...}]}]
            @param row_index: current row
            @return:
        """
        current_group = ''
        stt_group = 1
        stt_in_group = 1
        for k, v in data.items():
            # Fill group data
            if current_group != v['ranking_group']:
                sheet.write(row_index, 0, self.env['request.utils'].to_roman(stt_group),
                            style_dict['style_header_lv_4'])
                sheet.merge_range(row_index, 1, row_index, 52, v['ranking_group'], style_dict['style_header_lv_4'])
                current_group = v['ranking_group']
                stt_group += 1
                stt_in_group = 1
                row_index += 1
            # Fill ranking line
            sheet.write(row_index, 0, str(stt_in_group), style_dict['style_normal_text'])
            sheet.write(row_index, 1, v['department_id']['code'], style_dict['style_normal_text'])
            sheet.write(row_index, 2, v['department_id']['full_name'], style_dict['style_normal_text'])
            sheet.write(row_index, 3, v['department_id']['name'], style_dict['style_normal_text'])
            sheet.write(row_index, 4, v['number_response_department'], style_dict['style_normal_text'])
            sheet.write(row_index, 5, v['number_detail_assessment'], style_dict['style_normal_text'])
            # I
            self._fill_data_by_type(sheet, style_dict, v, row_index, 6)
            # II
            self._fill_data_by_type(sheet, style_dict, v['cross'], row_index, 22)
            # III
            self._fill_data_by_type(sheet, style_dict, v['internal'], row_index, 38)
            stt_in_group += 1
            row_index += 1

    def _fill_data_by_type(self, sheet, style_dict, data, row_index, from_index):
        sheet.write(row_index, from_index, data.get('average', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 1, data.get('ranking', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 2, data.get('quality', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 3, data.get('performance', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 4, data.get('attitude', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 5, data.get('comparison_average', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 6, data.get('comparison_ranking', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 7, data.get('comparison_quality', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 8, data.get('comparison_performance', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 9, data.get('comparison_attitude', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 10, data.get('sub_average', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 11, data.get('sub_ranking', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 12, data.get('sub_quality', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 13, data.get('sub_performance', ''), style_dict['style_normal_number'])
        sheet.write(row_index, from_index + 14, data.get('sub_attitude', ''), style_dict['style_normal_number'])

    def _get_excel_word_style(self, workbook):
        dict_type = {}
        dict_type['style_header_lv_1'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': 'Calibri',
            'font_size': 11,
            'text_wrap': True,
            'bold': True,
            'bg_color': '#a6a6a6'
        })
        dict_type['style_header_lv_2'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': 'Calibri',
            'font_size': 11,
            'text_wrap': True,
            'bold': True,
            'bg_color': '#f4b084'
        })

        dict_type['style_header_lv_3'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': 'Calibri',
            'font_size': 11,
            'text_wrap': True,
            'bold': True,
            'color': 'white',
            # 'height': 100,
            'bg_color': '#8497b0'
        })
        dict_type['style_header_lv_4'] = workbook.add_format({
            'valign': 'vcenter',
            'border': 1,
            'font_name': 'Calibri',
            'font_size': 11,
            'text_wrap': True,
            'bold': True,
            'bg_color': '#f4b084',
            'italic': True,
        })
        dict_type['style_normal_text'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 1,
            'font_name': 'Calibri',
            'font_size': 11,
            'text_wrap': True
        })
        dict_type['style_normal_number'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'right',
            'border': 1,
            'font_name': 'Calibri',
            'font_size': 11,
            'text_wrap': True
        })
        return dict_type

    # END: Export excel
