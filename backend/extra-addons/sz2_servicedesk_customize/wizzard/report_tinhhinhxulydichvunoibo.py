from datetime import datetime, date
import base64
import calendar
from datetime import datetime, timedelta
from io import BytesIO

from xlsxwriter.workbook import Workbook
import pytz
from odoo import models, fields, api, tools, _
from odoo.exceptions import ValidationError


class RequestWizardRateTask(models.TransientModel):
    _name = 'report.tinhhinhxulydvnoibo'
    _description = 'BÁO CÁO TÌNH HÌNH XỬ LÝ DỊCH VỤ NỘI BỘ'

    department_ids = fields.Many2many('hr.department', 'report_dv_department_id_rel', 'report_id', 'department_id', string='The department sent the request')
    categ_ids = fields.Many2many('request.category', string='Categories')
    type_ids = fields.Many2many('request.type', string='Request Type')
    stage_ids = fields.Many2many('request.stage', string="Stages")
    from_date = fields.Date(string='From Date', default=lambda self: date.today(), required=True)
    to_date = fields.Date(string='To Date', required=True)
    default_urgency = fields.Selection([
            ('0', _('All')),
            ('1', _('Normal')),
            ('2', _('Emergency')),
        ],
        string='Priority Level',
        default='0', required=True
    )
    security_level = fields.Selection([
        ('0', _('All')),
        ('security', 'Security'),
        ('not_security', 'Not Security'),
    ], string="Security Level", default='0', required=True)
    partner_department_ids = fields.Many2many('hr.department', 'report_dv_partner_department_id_rel', 'report_id', 'department_id', string='Department Partner')
    s_user_ids = fields.Many2many('res.users', 'report_dv_s_user_rel', 'report_id', 'user_id', string='The person in charge of the work')
    assign_department_ids = fields.Many2many('hr.department', 'report_dv_assign_department_id_rel', 'report_id', 'department_id', string='Assign Department')
    assign_user_ids = fields.Many2many('res.users', 'report_dv_assign_user_rel', 'report_id', 'user_id', string='Assigned to')
    data = fields.Binary('File', readonly=True)
    name = fields.Char('Filename', readonly=True)
    print_type = fields.Selection([
        ('landscape', 'Landscape Orientation'),
        ('portrait', 'Portrait Orientation')
    ], 'Print type', default='landscape')
    report_name = fields.Char(string='Report Name', default='Report Name')
    company_id = fields.Many2one('res.company', string='Company', required=True, default=lambda self: self.env.company)

    def get_timezone_offset(self):
        if self.env.user.tz:
            tz = pytz.timezone(self.env.user.tz).localize(datetime.now()).strftime('%z')
            # Timezone offset's format is for example: +0700, -1000,...
            return tz[:-2]
        return '+07'

    @api.onchange('from_date', 'to_date')
    def onchange_date(self):
        for r in self:
            if r.from_date:
                from_date = r.from_date.strftime('%d/%m/%Y')
            else:
                from_date = ''
            if r.to_date:
                to_date = r.from_date.strftime('%d/%m/%Y')
            else:
                to_date = ''
            r.report_name = 'BÁO CÁO TÌNH HÌNH XỬ LÝ DỊCH VỤ NỘI BỘ' + ' ' + from_date + ' ' + to_date

    # def str_query(self):
    #     if self.department_ids:
    #         author_department_ids = str(self.department_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         author_department_ids = '(0)'
    #     if self.categ_ids:
    #         categ_ids = str(self.categ_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         categ_ids = '(0)'
    #     if self.stage_ids:
    #         stage_ids = str(self.stage_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         stage_ids = '(0)'
    #     if self.partner_department_ids:
    #         partner_department_ids = str(self.partner_department_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         partner_department_ids = '(0)'
    #     if self.s_user_ids:
    #         s_user_ids = str(self.s_user_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         s_user_ids = '(0)'
    #     if self.assign_department_ids:
    #         assign_department_ids = str(self.assign_department_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         assign_department_ids = '(0)'
    #     if self.assign_user_ids:
    #         assign_user_ids = str(self.assign_user_ids.ids).replace('[', '(').replace(']', ')')
    #     else:
    #         assign_user_ids = '(0)'
    #
    #     query = """
    #             select rr.name as ma, rr.name_request as tieude, rr.request_text as ndngan,
    #             hd.code as cot5, hd.name as cot6, rp.name as cot7, hd2.code as cot8, hd2.name as cot9,
    #             rp2.name as cot10, rc.name as loaicv, rt.code as cot12, rt.name as chude,
    #             to_char((rr.date_created + '{tz}:00:00'::interval)::timestamp, 'DD/MM/YYYY HH:mm:SS') AS ngaytao, hd3.name as cot16,
    #             rs.name as cot17, to_char((rr.deadline_date + '{tz}:00:00'::interval)::timestamp, 'DD/MM/YYYY HH:mm:SS') AS deadline,
    #             rr.bas_limit_time as cot19, rr.sla_state as cot20,
    #             to_char((rr.actual_completion_date + '{tz}:00:00'::interval)::timestamp, 'DD/MM/YYYY HH:mm:SS') AS cot21, rr.quality_of_work as cot22,
    #             rr.personal_attitude as cot23, rr.default_urgency as cot24, rr.security_level as cot25,
    #             rr2.name as cot26, rr2.name_request as cot27, A.att as att, B.atv as atv
    #             from
    #             request_request rr
    #             left join hr_department hd on hd.id = rr.author_department_id
    #             left join res_users ru on ru.id = rr.s_user_id
    #             left join res_partner rp on rp.id = ru.partner_id
    #             left join hr_department hd2 on hd2.id = rr.assign_department
    #             left join res_users ru2 on ru2.id = rr.user_id
    #             left join res_partner rp2 on rp2.id = ru2.partner_id
    #             left join request_category rc on rc.id = rr.category_id
    #             left join request_type rt on rt.id = rr.type_id
    #             left join hr_department hd3 on hd3.id = rr.partner_department_id
    #             left join request_stage rs on rs.id = rr.stage_id
    #             left join request_request rr2 on rr2.id = rr.parent_id
    #             left join (
    #             select rr.id as request_id, string_agg(ba.name, ', ') as att
    #             from request_request rr
    #             left join request_request_attribute_rel ratt on rr.id = ratt.request_id
    #             left join bas_attribute ba on ba.id = ratt.attribute_id
    #             group by rr.id) A on A.request_id = rr.id
    #             left join (
    #             select rr.id as request_id, string_agg(bav.name, ', ') as atv
    #             from request_request rr
    #             left join request_request_attribute_value_rel ratv on rr.id = ratv.request_id
    #             left join bas_attribute_value bav on bav.id = ratv.value_id
    #             group by rr.id) B on B.request_id = rr.id
    #             where (rr.date_created + '{tz}:00:00'::interval)::timestamp BETWEEN '{from_date} 00:00:00.000000' AND '{to_date} 23:59:59.999999'
    #             and case when '{author_department_ids}' ='(0)' then 1=1 else hd.id in {author_department_ids} end
    #             and case when '{categ_ids}' ='(0)' then 1=1 else rc.id in {categ_ids} end
    #             and case when '{stage_ids}' ='(0)' then 1=1 else rs.id in {stage_ids} end
    #             and case when '{default_urgency}' ='(0)' then 1=1 else rr.default_urgency = '{default_urgency}' end
    #             and case when '{security_level}' ='(0)' then 1=1 else rr.security_level = '{security_level}' end
    #             and case when '{partner_department_ids}' ='(0)' then 1=1 else hd3.id in {partner_department_ids} end
    #             and case when '{s_user_ids}' ='(0)' then 1=1 else ru.id in {s_user_ids} end
    #             and case when '{assign_department_ids}' ='(0)' then 1=1 else hd2.id in {assign_department_ids} end
    #             and case when '{assign_user_ids}' ='(0)' then 1=1 else ru2.id in {assign_user_ids} end
    #             order by rr.date_created
    #             """.format(from_date=self.from_date,
    #                        to_date=self.to_date,
    #                        tz=self.get_timezone_offset() or 7,
    #                        author_department_ids=author_department_ids,
    #                        categ_ids=categ_ids,
    #                        stage_ids=stage_ids,
    #                        default_urgency=self.default_urgency,
    #                        security_level=self.security_level,
    #                        partner_department_ids=partner_department_ids,
    #                        s_user_ids=s_user_ids,
    #                        assign_department_ids=assign_department_ids,
    #                        assign_user_ids=assign_user_ids,
    #                        )
    #     return query

    def get_data(self):
        str_query = self.str_query()
        self._cr.execute(str_query)
        lines = self._cr.dictfetchall()
        buf = BytesIO()
        wb = Workbook(buf)
        wssheet = wb.add_worksheet('Sheet1')
        wb.formats[0].font_name = 'Times New Roman'
        wb.formats[0].font_size = 11
        wssheet.set_paper(9)  # A4 210 x 297 mm
        wssheet.center_horizontally()
        wssheet.set_margins(left=0.28, right=0.28, top=0.5, bottom=0.5)
        wssheet.repeat_rows(10)  # Repeat the first two rows.
        wssheet.fit_to_pages(1, 0)  # -- 1 page wide and as long as necessary.
        # if self.print_type == 'portrait':
        #     wssheet.set_portrait()
        # else:
        wssheet.set_landscape()

        # #--------------- Set Col Width ---------------------------
        wssheet.set_column(0, 0, 13)
        wssheet.set_column(1, 1, 20)
        wssheet.set_column(2, 2, 45)
        wssheet.set_column(3, 3, 45)
        wssheet.set_column(4, 4, 25)
        wssheet.set_column(5, 5, 35)
        wssheet.set_column(6, 6, 25)
        wssheet.set_column(7, 7, 20)
        wssheet.set_column(8, 8, 35)
        wssheet.set_column(9, 9, 25)
        wssheet.set_column(10, 10, 25)
        wssheet.set_column(11, 11, 25)
        wssheet.set_column(12, 12, 35)
        wssheet.set_column(13, 13, 25)
        wssheet.set_column(14, 14, 25)
        wssheet.set_column(15, 15, 15)
        wssheet.set_column(16, 16, 20)
        wssheet.set_column(17, 17, 15)
        wssheet.set_column(18, 18, 15)
        wssheet.set_column(19, 19, 15)
        wssheet.set_column(20, 20, 15)
        wssheet.set_column(21, 21, 15)
        wssheet.set_column(22, 22, 15)
        wssheet.set_column(23, 23, 15)
        wssheet.set_column(24, 24, 20)
        wssheet.set_column(25, 25, 35)
        wssheet.set_column(26, 26, 45)
        wssheet.set_column(27, 27, 45)

        # TO DO : Count row to set series
        bold = wb.add_format({'bold': 1})
        merge_format = wb.add_format({
            'bold': 1, 'border': 1, 'align': 'center', 'valign': 'vcenter', 'fg_color': 'yellow'})
        bold_right_big = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'font_name': 'Times New Roman',
        })
        bold = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'valign': 'vcenter', 'font_name': 'Times New Roman',
        })
        bold_title = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'valign': 'vcenter', 'align': 'center', 'font_name': 'Times New Roman',
        })
        bold_sum = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'valign': 'vcenter', 'align': 'right', 'font_name': 'Times New Roman', 'border': 1,
            'num_format': '#,##0',
        })
        right = wb.add_format({
            'text_wrap': 1, 'align': 'right', 'text_wrap': 1, 'valign': 'vcenter', 'num_format': '#,##0',
            'font_name': 'Times New Roman',
        })
        footer_bold = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'left', 'valign': 'vcenter', 'num_format': '#,##0',
            'font_name': 'Times New Roman', 'border': 1,
        })
        footer_bold_right = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'num_format': '#,##0',
            'font_name': 'Times New Roman',
            'border': 1,
        })
        center = wb.add_format({
            'text_wrap': 1, 'align': 'center', 'text_wrap': 1, 'valign': 'vcenter', 'font_name': 'Times New Roman',
        })
        title = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'font_size': 16,
            'font_name': 'Times New Roman', 'border': 1,
        })
        left = wb.add_format({
            'text_wrap': 1, 'align': 'left', 'text_wrap': 1, 'valign': 'vcenter', 'font_name': 'Times New Roman',
        })
        table_header = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'border': 1,
            'font_name': 'Times New Roman', 'fg_color': '#e0e0e0'
        })

        table_header1 = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'border': 1,
            'font_name': 'Times New Roman', 'fg_color': '#e0e0e0', 'font_size': 11
        })
        row_date_default = wb.add_format({
            'text_wrap': 1,
            'align': 'center',
            'valign': 'vcenter',
            'border': 1,
            'font_name': 'Times New Roman',
            'num_format': 'dd/mm/yyyy'
        })

        table_header_origin = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'left', 'valign': 'vcenter', 'border': 1,
            'font_name': 'Times New Roman', 'num_format': '#,##0'
        })
        table_row_center = wb.add_format({
            'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'border': 1, 'font_name': 'Times New Roman', 'num_format': '#,##0'
        })
        table_row_center_bold = wb.add_format({
            'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'border': 1, 'font_name': 'Times New Roman', 'num_format': '#,##0', 'bold': 1
        })
        table_row_center1 = wb.add_format({
            'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'border': 1, 'font_name': 'Times New Roman', 'num_format': '#,##0.00'
        })
        table_row_left = wb.add_format({
            'text_wrap': 1, 'align': 'left', 'valign': 'vcenter', 'border': 1, 'font_name': 'Times New Roman',
        })
        table_row_left_bold = wb.add_format({
            'text_wrap': 1, 'align': 'left', 'valign': 'vcenter', 'border': 1, 'font_name': 'Times New Roman', 'bold': 1,
        })

        table_row_left1 = wb.add_format({
            'text_wrap': 1, 'align': 'left', 'valign': 'vcenter', 'border': 1, 'font_name': 'Times New Roman', 'bold': 1,
        })

        table_row_left_hightline = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'left', 'valign': 'vcenter', 'border': 1,
            'font_name': 'Times New Roman',
        })

        table_row_right = wb.add_format({
            'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'border': 1, 'num_format': '#,##0',
            'font_name': 'Times New Roman',
        })

        table_row_right1 = wb.add_format({
            'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'border': 1, 'num_format': '#,##0',
            'font_name': 'Times New Roman', 'bold': 1,
        })
        table_row_right_interest = wb.add_format({
            'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'border': 1, 'num_format': '#,##0.0000',
            'font_name': 'Times New Roman',
        })

        table_row_stt = wb.add_format({
            'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'border': 1, 'num_format': '#,##0',
            'font_name': 'Times New Roman',
        })
        center_bold = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'center', 'text_wrap': 1, 'valign': 'vcenter',
            'font_name': 'Times New Roman',
        })

        table_row_right_hightline = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'right', 'valign': 'vcenter', 'border': 1, 'num_format': '#,##0',
            'font_name': 'Times New Roman',
        })
        nghieng = wb.add_format({
            'italic': 1,
            'text_wrap': 1,
            'align': 'left',
            'text_wrap': 1,
            'valign': 'vcenter',
            'font_name': 'Times New Roman',
        })

        bold_left = wb.add_format({
            'bold': 1,
            'text_wrap': True,
            'align': 'left',
            'valign': 'vcenter',
            'font_name': 'Times New Roman',
        })
        title_nt = wb.add_format({
            'bold': 1, 'text_wrap': 1, 'align': 'center', 'valign': 'vcenter', 'font_size': 16,
            'font_name': 'Times New Roman', 'left': 1, 'right': 1, 'bottom': 1,
        })
        bold_left1 = wb.add_format({
            'left': 1,
            'right': 1,
            'text_wrap': True,
            'align': 'left',
            'valign': 'vcenter',
            'font_name': 'Times New Roman',
        })

        title_report_style = wb.add_format({
            'font_color': 'blue',
            'bold': 1,
            'text_wrap': True,
            'align': 'center',
            'valign': 'vcenter',
            'font_name': 'Times New Roman',
            'font_size': 16,
        })
        row_default_italic = wb.add_format({
            'bold': 1,
            'text_wrap': True,
            'align': 'center',
            'valign': 'vcenter',
            'font_size': 11,
            'font_name': 'Times New Roman',
            'italic': 1,
        })
        # --------------------------------- Insert Logo -------------------------------------------
        if self.company_id.logo:
            size = (None, 80)
            # img = tools.image_resize_image(self.company_id.logo, size, avoid_if_small=True)
            # wssheet.insert_image('A1', 'logo.png',
            #                      {'image_data': BytesIO(base64.b64decode(img)), 'x_offset': 0, 'y_offset': 0})
            wssheet.merge_range("A1:B4", u'', title)
        wssheet.merge_range("C3:H4", u'', title_nt)
        company = self.company_id
        company_name = company and company.name or ''
        addr_from = company.partner_id.street
        wssheet.merge_range("C1:H1", company_name, bold_left1)
        wssheet.merge_range("C2:H2", addr_from, bold_left1)
        wssheet.merge_range("A6:AB6", u'BÁO CÁO TÌNH HÌNH XỬ LÝ DỊCH VỤ NỘI BỘ', title_report_style)
        str_date = u'Từ ngày: {from_date} đến ngày {to_date}'.format(from_date=self.from_date.strftime('%d/%m/%Y'),
                                                                     to_date=self.to_date.strftime('%d/%m/%Y'))

        row = 11
        wssheet.write("A{row}".format(row=row), u'STT', table_header)
        wssheet.write("B{row}".format(row=row), u'Mã yêu cầu hỗ trợ', table_header)
        wssheet.write("C{row}".format(row=row), u'Tiêu đề công việc', table_header)
        wssheet.write("D{row}".format(row=row), u'Nội dung ngắn gọn', table_header)
        wssheet.write("E{row}".format(row=row), u'Mã PB gửi yêu cầu', table_header)
        wssheet.write("F{row}".format(row=row), u'Tên PB gửi yêu cầu', table_header)
        wssheet.write("G{row}".format(row=row), u'Tên nhân sự gửi yêu cầu', table_header)
        wssheet.write("H{row}".format(row=row), u'Mã PB tiếp nhận', table_header)
        wssheet.write("I{row}".format(row=row), u'Tên PB tiếp nhận', table_header)
        wssheet.write("J{row}".format(row=row), u'Tên nhân sự tiếp nhận cv', table_header)
        wssheet.write("K{row}".format(row=row), u'Loại công việc', table_header)
        wssheet.write("L{row}".format(row=row), u'Mã chủ đề công việc', table_header)
        wssheet.write("M{row}".format(row=row), u'Chủ đề công việc', table_header)
        wssheet.write("N{row}".format(row=row), u'Ngày tạo yêu cầu', table_header)
        wssheet.write("O{row}".format(row=row), u'On behalf of', table_header)
        wssheet.write("P{row}".format(row=row), u'Trạng thái', table_header)
        wssheet.write("Q{row}".format(row=row), u'Ngày hoàn thành theo kế hoạch', table_header)
        wssheet.write("R{row}".format(row=row), u'Số giờ SLA kế hoạch (giờ)', table_header)
        wssheet.write("S{row}".format(row=row), u'SLA status', table_header)
        wssheet.write("T{row}".format(row=row), u'Ngày hoàn thành thực tế', table_header)
        wssheet.write("U{row}".format(row=row), u'Chất lượng công việc', table_header)
        wssheet.write("V{row}".format(row=row), u'Thái độ nhân sự', table_header)
        wssheet.write("W{row}".format(row=row), u'Mức độ ưu tiên', table_header)
        wssheet.write("X{row}".format(row=row), u'Mức độ bảo mật', table_header)
        wssheet.write("Y{row}".format(row=row), u'Mã công việc cha', table_header)
        wssheet.write("Z{row}".format(row=row), u'Tiêu đề công việc cha', table_header)
        wssheet.write("AA{row}".format(row=row), u'Thuộc tính', table_header)
        wssheet.write("AB{row}".format(row=row), u'Giá trị thuộc tính', table_header)
        row += 1
        n = 1
        for line in lines:
            wssheet.write("A{row}".format(row=row), n, table_row_center)
            wssheet.write("B{row}".format(row=row), line['ma'] or '', row_date_default)
            wssheet.write("C{row}".format(row=row), line['tieude'] or '', table_row_left)
            wssheet.write("D{row}".format(row=row), tools.html2plaintext(line['ndngan']) or '', table_row_left)
            wssheet.write("E{row}".format(row=row), line['cot5'] or '', table_row_center)
            wssheet.write("F{row}".format(row=row), line['cot6'] or '', table_row_left)
            wssheet.write("G{row}".format(row=row), line['cot7'] or '', table_row_left)
            wssheet.write("H{row}".format(row=row), line['cot8'] or '', table_row_center)
            wssheet.write("I{row}".format(row=row), line['cot9'], table_row_left)
            wssheet.write("J{row}".format(row=row), line['cot10'], table_row_left)
            wssheet.write("K{row}".format(row=row), line['loaicv'], table_row_left)
            wssheet.write("L{row}".format(row=row), line['cot12'], table_row_center)
            wssheet.write("M{row}".format(row=row), line['chude'], table_row_left)
            wssheet.write("N{row}".format(row=row), line['ngaytao'], table_row_center)
            wssheet.write("O{row}".format(row=row), line['cot16'], table_row_left)
            wssheet.write("P{row}".format(row=row), line['cot17'], table_row_center)
            wssheet.write("Q{row}".format(row=row), line['deadline'], table_row_center)
            wssheet.write("R{row}".format(row=row), line['cot19'], table_row_right)
            wssheet.write("S{row}".format(row=row), line['cot20'], table_row_center)
            wssheet.write("T{row}".format(row=row), line['cot21'], table_row_center)
            wssheet.write("U{row}".format(row=row), line['cot22'], table_row_center)
            wssheet.write("V{row}".format(row=row), line['cot23'], table_row_center)
            wssheet.write("W{row}".format(row=row), line['cot24'], table_row_center)
            wssheet.write("X{row}".format(row=row), line['cot25'], table_row_center)
            wssheet.write("Y{row}".format(row=row), line['cot26'], table_row_center)
            wssheet.write("Z{row}".format(row=row), line['cot27'], table_row_left)
            wssheet.write("AA{row}".format(row=row), line['att'], table_row_left)
            wssheet.write("AB{row}".format(row=row), line['atv'], table_row_left)
            n += 1
            row += 1
        wb.close()
        buf.seek(0)
        xlsx_data = buf.getvalue()
        data = base64.encodebytes(xlsx_data)
        return data

    def action_print(self):
        self.ensure_one()
        report_name = (self.report_name or 'Report') + '.xlsx'
        data = self.get_data()
        self.write({'data': data, 'name': report_name})
        return {
            'type': 'ir_actions_z_download_report',
            'data': {'model': self._name,
                     'options': {},
                     'output_format': report_name,
                     'financial_id': self.id,
                     }
        }
