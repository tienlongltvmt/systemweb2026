import IconEmojiVoc from '@assets/iconEmojiVoc';

export const listEmojis = {
    score_attitude: [
        {
            id: 1,
            value: '1',
            src: IconEmojiVoc.un_pick_1,
            src_checked: IconEmojiVoc.sgr_1,
            title: 'Dịch vụ tồi tệ',
        },
        {
            id: 2,
            value: '2',
            src: IconEmojiVoc.un_pick_2,
            src_checked: IconEmojiVoc.sgr_2,
            title: 'Dịch vụ kém',
        },
        {
            id: 3,
            value: '3',
            src: IconEmojiVoc.un_pick_3,
            src_checked: IconEmojiVoc.sgr_3,
            title: 'Dịch vụ tiêu chuẩn',
        },
        {
            id: 4,
            value: '4',
            src: IconEmojiVoc.un_pick_4,
            src_checked: IconEmojiVoc.sgr_4,
            title: 'Dịch vụ tốt',
        },
        {
            id: 5,
            value: '5',
            src: IconEmojiVoc.un_pick_5,
            src_checked: IconEmojiVoc.sgr_5,
            title: 'Dịch vụ xuất sắc',
        },
    ],
    score_performance: [
        {
            id: 1,
            value: '1',
            src: IconEmojiVoc.un_pick_1,
            src_checked: IconEmojiVoc.sgr_1,
            title: 'Dịch vụ tồi tệ',
        },
        {
            id: 2,
            value: '2',
            src: IconEmojiVoc.un_pick_2,
            src_checked: IconEmojiVoc.sgr_2,
            title: 'Dịch vụ kém',
        },
        {
            id: 3,
            value: '3',
            src: IconEmojiVoc.un_pick_3,
            src_checked: IconEmojiVoc.sgr_3,
            title: 'Dịch vụ tiêu chuẩn',
        },
        {
            id: 4,
            value: '4',
            src: IconEmojiVoc.un_pick_4,
            src_checked: IconEmojiVoc.sgr_4,
            title: 'Dịch vụ tốt',
        },
        {
            id: 5,
            value: '5',
            src: IconEmojiVoc.un_pick_5,
            src_checked: IconEmojiVoc.sgr_5,
            title: 'Dịch vụ xuất sắc',
        },
    ],
    score_quality: [
        {
            id: 1,
            value: '1',
            src: IconEmojiVoc.un_pick_1,
            src_checked: IconEmojiVoc.sgr_1,
            title: 'Dịch vụ tồi tệ',
        },
        {
            id: 2,
            value: '2',
            src: IconEmojiVoc.un_pick_2,
            src_checked: IconEmojiVoc.sgr_2,
            title: 'Dịch vụ kém',
        },
        {
            id: 3,
            value: '3',
            src: IconEmojiVoc.un_pick_3,
            src_checked: IconEmojiVoc.sgr_3,
            title: 'Dịch vụ tiêu chuẩn',
        },
        {
            id: 4,
            value: '4',
            src: IconEmojiVoc.un_pick_4,
            src_checked: IconEmojiVoc.sgr_4,
            title: 'Dịch vụ tốt',
        },
        {
            id: 5,
            value: '5',
            src: IconEmojiVoc.un_pick_5,
            src_checked: IconEmojiVoc.sgr_5,
            title: 'Dịch vụ xuất sắc',
        },
    ],
};

export const LIST_NOTE = {
    score_attitude: {
        1: [
            {
                title: 'Quan cách/coi thường:',
                dataText: [
                    'Trịch thượng, hách dịch, hạch sách, nhũng nhiễu, cửa quyền, áp đặt, không lắng nghe, ngôn ngữ/hành vi thiếu tôn trọng',
                ],
            },
            { title: 'Không hợp tác,lảng tránh, đùn đẩy', dataText: [] },
            { title: 'Vô trách nhiệm, né tránh', dataText: [] },
        ],
        2: [
            {
                title: 'Vô cảm:',
                dataText: [
                    'Thờ ơ, hời hợt, lạnh nhạt, dửng dưng, giao tiếp không chuẩn mực',
                ],
            },
            {
                title: 'Hợp tác miễn cưỡng, đối phó',
                dataText: [],
            },
            { title: 'Thiếu tinh thần trách nhiệm, qua loa', dataText: [] },
        ],
        3: [
            {
                title: 'Chuyên nghiệp, chuẩn mực:',
                dataText: [
                    'Hòa nhã, ḷich sự, đúng mực trong giao tiếp, luôn tôn trọng đồng nghiệp',
                ],
            },
            { title: 'Hợp tác:', dataText: ['Chủ động hợp tác trong công việc'] },
            {
                title: 'Chủ động hợp tác',
                dataText: [],
            },
            {
                title: 'Có tinh thần trách nhiệm, vì mục tiêu chung',
                dataText: [],
            },
        ],
        4: [
            {
                title: 'Ân cần, chu đáo:',
                dataText: [
                    'Kiên nhẫn lắng nghe, Cầu thị, tiếp thu những nhận xét/phàn nàn và phản hồi một cách chân thành',
                ],
            },
            { title: 'Sẵn sàng hợp tác trong các tình huống gấp/khẩn', dataText: [] },
            {
                title: 'Tinh thần trách nhiệm cao, đặt lợi ích khách hàng lên đầu',
                dataText: [],
            },
        ],
        5: [
            {
                title: 'Niềm nở, nhiệt tâm:',
                dataText: ['Thấu cảm, tạo dựng được niềm tin cậy, tín nhiệm cao'],
            },
            { title: 'Chủ động hợp tác, tận tình hỗ trợ', dataText: [] },
            {
                title: 'Luôn thể hiện tinh thần trách nhiệm cao, đặt lợi ích của khách hàng và mục tiêu chung lên hàng đầu',
                dataText: [],
            },
        ],
    },
    score_performance: {
        1: [
            {
                title: '',
                dataText: [
                    'Thời gian đóng công việc trên 150% so với thời gian cam kết (không có lý do chính đáng được khách hàng đồng thuận)',
                ],
            },
        ],
        2: [
            {
                title: '',
                dataText: [
                    'Thời gian đóng công việc từ trên 110% - 150% so với thời gian cam kết (không có lý do chính đáng được khách hàng đồng thuận)',
                ],
            },
        ],
        3: [
            {
                title: '',
                dataText: [
                    'Thời gian đóng công việc từ trên 90%-110% so với thời gian cam kết',
                    'Đã chủ động thông tin về thời hạn mới nhằm đảm bảo kết quả công việc chung',
                ],
            },
        ],
        4: [
            {
                title: '',
                dataText: [
                    'Thời gian đóng công việc từ trên 80% đến 90% so với thời gian cam kết với chất lượng ở mức tiêu chuẩn',
                ],
            },
        ],
        5: [
            {
                title: '',
                dataText: [
                    'Thời gian đóng công việc đến 80% so với thời gian cam kết với chất lượng ở mức Tốt',
                ],
            },
        ],
    },
    score_quality: {
        1: [
            {
                title: 'Hồ sơ/Tài liệu:',
                dataText: ['Làm mất mát, thất lạc hồ sơ/tài liệu gốc'],
            },
            {
                title: 'Chuyên môn:',
                dataText: [
                    'Cung cấp thông tin sai lệch hoặc không cập nhật do chuyên môn yếu, ảnh hưởng nghiêm trọng tới công việc, uy tín, quyết định của khách hàng',
                ],
            },
            { title: 'Không đưa ra giải pháp', dataText: [] },
        ],
        2: [
            {
                title: 'Hồ sơ/Tài liệu:',
                dataText: [
                    'Yêu cầu khách hàng cung cấp/bổ sung hồ sơ/tài liệu lắt nhắt, không nhất quán',
                ],
            },
            {
                title: 'Chuyên môn:',
                dataText: [
                    'Cung cấp kết quả dịch vụ không rõ ràng, đầy đủ, nửa vời, không đúng trọng tâm yêu cầu',
                ],
            },
            { title: 'Đề xuất giải pháp không khả thi/thực tiễn', dataText: [] },
        ],
        3: [
            {
                title: 'Hồ sơ/Tài liệu:',
                dataText: ['Quy định/hướng dẫn hồ sơ, tài liệu đầy đủ, rõ ràng'],
            },
            {
                title: 'Chuyên môn:',
                dataText: [
                    'Cung cấp kết quả dịch vụ rõ ràng, chính xác, đáp ứng đúng và đủ yêu cầu chuyên môn',
                ],
            },
            { title: 'Đề xuất giải pháp phù hợp, khả thi', dataText: [] },
        ],
        4: [
            {
                title: 'Hồ sơ/Tài liệu:',
                dataText: ['Đáp ứng dịch vụ tiêu chuẩn'],
            },
            {
                title: 'Chuyên môn:',
                dataText: [
                    'Đáp ứng dịch vụ tiêu chuẩn',
                ],
            },
            { title: 'Chủ động tư vấn, đề xuất các giải pháp tối ưu', dataText: [] },
        ],
        5: [
            {
                title: 'Hồ sơ/Tài liệu:',
                dataText: ['Đáp ứng dịch vụ tiêu chuẩn'],
            },
            { title: 'Chuyên môn:', dataText: ['Đáp ứng dịch vụ tiêu chuẩn/tốt'] },
            {
                title: 'Chủ động đề xuất các giải pháp tối ưu giúp cải tiến, rút gọn quy trình, nâng cao hiệu quả công việc',
                dataText: [],
            },
        ],
    },
};

export const LIST_NOTE_TITLE = {
    score_attitude: {
        1:
            'Quan cách/coi thường: ' +
            'Trích thượng, hách dịch, hạch sách, nhũng nhiễu, cửa quyền , áp đặt, không lắng nghe ' +
            ' Dè bỉu, có lời nói/cử chỉ/hành động/từ ngữ thiếu tôn trọng, ngôn ngữ cộc lốc, cao giọng, sẵng giọng / ' +
            'Không hợp tác: ' +
            'Lảng tránh đùn đẩy / ' +
            'Vô trách nhiệm: ' +
            ' Né tránh',
        2: 'Vô cảm: Thờ ơ, hời hợt, lạnh nhạt, dửng dưng , Giao tiếp không chuẩn mực, xưng hô không lễ phép,không chăm chú lắng nghe / Hợp tác miễn cưỡng: Không tích cực hợp tác phối hợp, đối phó / Thiếu tinh thần trách nhiệm: Qua loa xong việc',
        3: 'Chuyên nghiệp: Hòa nhã, lịch sự, đúng mực trong giao tiếp, tương tác với đồng nghiệp, luôn tôn trọng đồng nghiệp cho dù đồng nghiệp không đồng cấp hoặc ít tuổi hơn mình / Hợp tác: Chủ động hợp tác trong công việc / Có tinh thần trách nhiệm: Luôn vì mục tiêu chung của Tập đoàn',
        4:
            'Ân cần chu đáo: Kiên nhẫn lắng nghe, thấu tình đạt lý / Có thái độ cầu thị: tiếp thu nhũng nhận xét/góp ý/phàn nàn của khách hàng một cách lịch sự, chân thành, chuẩn mực và vẫn giữ hòa khí, mối quan hệ tốt với khách hàng / ' +
            'Sẵn sàng hợp tác: Thể hiện rõ thái độ tích cực, tinh thần khẩn trương phối hợp trong tình huống khẩn/cấp / Có tinh thần trách nhiệm cao: Đặt lợi ích của khách hàng lên đầu',
        5:
            'Niềm nở, Nhiệt tâm: Chủ động trao đổi, chia sẻ, lắng nghe, thể hiện sự đồng cảm, khơi gợi được ý kiến của khách hàng, tạo dựng được sự tin cậy, tín nhiệm cao / Chủ động hợp tác: Tận tình chỉ dẫn hỗ trợ / ' +
            ' Luôn thể hiện tinh thần trách nhiệm cao: Luôn đặt lợi ích của khách hàng và mục tiêu chung của Tập đoàn lên hàng đầu đối với bất cứ yêu cầu cung cấp dịch vụ của khách hàng',
    },
    score_performance: {
        1: 'Thời gian hoàn tất công việc thực tế > 150% Thời gian cam kết ',
        2: '120% Thời gian cam kết < Thời gian hoàn tất công việc thực tế  <=  150% Thời gian cam kết',
        3: '90% Thời gian cam kết < Thời gian hoàn tất công việc thực tế <=120% Thời gian cam kết',
        4: '75% Thời gian cam kết < Thời gian hoàn tất công việc thực tế <= 90 % Thời gian cam kết ',
        5: 'Thời gian hoàn tất công việc thực tế  <=75% Thời gian cam kết',
    },
    score_quality: {
        1: 'Hồ sơ/tài liệu: Làm mất mát, thất lạc hồ sơ/tài liệu gốc / Chuyên môn/nghiệp vụ: Cung cấp thông tin sai lệch hoặc không cập nhật do chuyên môn yếu, ảnh hưởng nghiêm trọng tới công việc, uy tín, quyết định của khách hàng / Không đưa ra giải pháp',
        2: 'Hồ sơ/tài liệu: Yêu cầu khách hàng cung cấp/bổ sung Hồ sơ/tài liệu lắt nhắt, nhiều lần,mỗi lần một yêu cầu khác / Chuyên môn/nghiệp vụ: Kết quả sản phẩm dịch vụ cung cấp không rõ ràng, không đầy đủ, lấp nửng nửa vời, không đúng trọng tâm yêu cầu / Đề xuất giải pháp không khả thi: Không mang tính thực tiễn',
        3: 'Hồ sơ/tài liệu: Yêu cầu/hướng dẫn hàng cung cấp/bổ sung Hồ sơ/tài liệu đầy đủ trong 1 lần / Chuyên môn/nghiệp vụ: sản phẩm dịch vụ : Cung cấp rõ ràng, chính xác, đáp ứng đúng và đủ yêu cầu chuyên môn nghiệp vụ / Đề xuất giải pháp: Phù hợp và khả thi',
        4: 'Hồ sơ/tài liệu: Kiên nhẫn lắng nghe, thấu tình đạt lý / Chuyên môn/nghiệp vụ: Tư vấn/thẩm định/phản hồi/giải đáp rõ ràng, đầy đủ, minh bạch / Chức năng nhiệm vụ tư vấn, đề xuất: Các giải pháp tối ưu',
        5:
            'Hồ sơ/tài liệu: Có đầy đủ các hướng dẫn/quy định về hồ sơ/tài liệu để hiểu, rõ ràng; khách hàng có thể chủ động tham khảo, tra cứu trước khi gửi yêu cầu cung cấp dịch vụ / ' +
            'Chuyên môn/nghiệp vụ: Sản phẩm dịch vụ cung cấp đảm bảo tính chính xác, mạch lạc, xúc tích, có khả năng hỗ trợ khách hàng ra các quyết định kịp thời , chính xác và hiệu quả / ' +
            'Chủ động đề xuất các giải pháp tối ưu: Nhân diện các xu thế trong bối cảnh hiện tại chủ động đề xuất giải pháp tối ưu giúp cải tiến, rút ngọn quy trình, nâng cao hiệu quả công việc của khách hàng, Tư vấn cách thức giúp khách hàng có thể linh hoạt áp dụng, đưa ra được các giải pháp thấu tình, đạt lý...',
    },
};

export const LIST_RATING_POINT_FEELING = [
    {
        name: 'score_quality',
        title: 'diem_chat_luong',
    },
    {
        name: 'score_performance',
        title: 'diem_toc_do',
    },
    {
        name: 'score_attitude',
        title: 'diem_thai_do',
    },
];
