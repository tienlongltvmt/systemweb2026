import React from 'react';
import {
    Box, Typography,FormHelperText, Popover
} from '@material-ui/core';
import iconGroupDissatified from '@assets/icon/iconGroupDissatified.svg';
import iconGroupSatisfidAlt from '@assets/icon/iconGroupSatisfidAlt.svg';
import iconGroupSatisfied from '@assets/icon/iconGroupSatisfied.svg';
import iconGroupVeryDissatisfied from '@assets/icon/iconGroupVeryDissatisfied.svg';
import iconGroupVerySatisfied from '@assets/icon/iconGroupVerySatisfied.svg';

import iconGroup1Star from '@assets/icon/iconGroup1Star.svg';
import iconGroup2Star from '@assets/icon/iconGroup2Star.svg';
import iconGroup3Star from '@assets/icon/iconGroup3Star.svg';
import iconGroup4Star from '@assets/icon/iconGroup4Star.svg';
import iconGroup5Star from '@assets/icon/iconGroup5Star.svg';


export const dataSample = {
    process: {
        title: 'Tiến độ công việc',
        dataItems: [
            {
                id: 1,
                val: 'teribleService',
                icon: <Box 
                    height={20}
                    width={300}
                    display={'flex'}
                >
                    <Box  
                        bgcolor={'#FF0101'}
                        width={'20%'}
                        height={20}
                    >
                    </Box>
                    <Box  
                        height={20}
                        bgcolor={'#F5F5F5'}
                        width={'80%'}
                    ></Box>
                </Box>,
                detail: {
                    progess:"Mức 1",
                    title: 'Dịch vụ tồi tệ',
                    list: [
                        {
                            title: '',
                            reasons: [
                               'Thời gian hoàn tất công việc thực tế > 150% Thời gian cam kết'
                            ]
                        }
                    ]
                }
            },
            {
                id: 2,
                val: 'badService',
                icon: <Box 
                    height={20}
                    width={300}
                    display={'flex'}
                >
                    <Box  
                        bgcolor={'#F8BD13'}
                        width={'40%'}
                        height={20}
                    />
                    <Box  
                        height={20}
                        bgcolor={'#F5F5F5'}
                        width={'60%'}
                    />
                </Box>,
                detail: {
                    progess:"Mức 2",
                    title: 'Dịch vụ kém',
                    list: [
                        {
                            title: '',
                            reasons: [
                                '120% Thời gian cam kết < Thời gian hoàn tất công việc thực tế  <=  150% Thời gian cam kết'
                            ]
                        }
                        
                    ]
                }
            },
            {
                id: 3,
                val: ' standardService',
                icon: <Box 
                    height={20}
                    width={300}
                    display={'flex'}
                >
                    <Box  
                        bgcolor={'#16BC6D'}
                        width={'60%'}
                        height={20}
                    />
                    <Box  
                        height={20}
                        bgcolor={'#F5F5F5'}
                        width={'40%'}
                    />
                </Box>,
                detail: {
                    progess:"Mức 3",
                    title: 'Dịch vụ tiêu chuẩn',
                    list: [
                        {
                            title: '',
                            reasons: [
                               '90% Thời gian cam kết < Thời gian hoàn tất công việc thực tế <=120% Thời gian cam kết'
                            ]
                        }
                    ]
                }
            },
            {
                id: 4,
                val: 'goodService',
                icon: <Box 
                    height={20}
                    width={300}
                    display={'flex'}
                >
                    <Box  
                        bgcolor={'#16BC6D'}
                        width={'80%'}
                        height={20}
                    />
                    <Box  
                        height={20}
                        bgcolor={'#F5F5F5'}
                        width={'20%'}
                    />
                </Box>,
                detail: {
                    progess:"Mức 4",
                    title: 'Dịch vụ tốt',
                    list: [
                        {
                            title: '',
                            reasons: [
                                '75% Thời gian cam kết < Thời gian hoàn tất công việc thực tế <= 90 % Thời gian cam kết'
                            ]
                        }
                    ]
                }
            },
            {
                id: 5,
                val: 'awsomeService',
                icon: <Box 
                    height={20}
                    width={300}
                    display={'flex'}
                >
                    <Box  
                        bgcolor={'#16BC6D'}
                        width={'100%'}
                        height={20}
                    />
                    <Box  
                        height={20}
                        bgcolor={'#F5F5F5'}
                        width={'0%'}
                    />
                </Box>,
                detail: {
                    progess:"Mức 5",
                    title: 'Dịch vụ xuất sắc/vượt trội',
                    list: [
                        {
                            title: '',
                            reasons: [
                                'Thời gian hoàn tất công việc thực tế  <=75% Thời gian cam kết'
                            ]
                        }
                    ]
                }
            },
        ]
    },
    attribute: {
        title: 'Thái độ nhân sự',
        dataItems: [
            {
                id: 1,
                val: 'teribleService',
                icon: iconGroupVeryDissatisfied,
                detail: {
                    title: 'Dịch vụ tồi tệ',
                    list: [
                        {
                            title: 'Quan cách/Coi thường',
                            reasons: [
                                'Trịch thượng, hách dịch, hạch sách, nhũng nhiễu, cửa quyền, áp đặt, không lắng nghe',
                                'Dè bỉu, có lời nói/cử chỉ/hành động/từ ngữ thiếu tôn trọng, ngôn ngữ cộc lốc, cao giọng, sẵng giọng'
                            ]
                        },
                        {
                            title: 'Không hợp tác',
                            reasons: [
                                'Lảng tránh, đùn đẩy',
                            ]
                        },
                        {
                            title: 'Vô trách nhiệm',
                            reasons: [
                                'Né tránh',
                            ]
                        },
    
                    ]
                }
            },
            {
                id: 2,
                val: 'badService',
                icon: iconGroupDissatified,
                detail: {
                    title: 'Dịch vụ kém',
                    list: [
                        {
                            title: 'Vô cảm',
                            reasons: [
                                'Thờ ơ, hời hợt, lạnh nhạt, dửng dưng',
                                'Giao tiếp không chuẩn mực, xưng hô không lễ phép, không chăm chú lắng nghe'
                            ]
                        },
                        {
                            title: 'Hợp tác miễn cưỡng',
                            reasons: [
                                'Không tích cực hợp tác/phối hợp, đối phó',
                            ]
                        },
                        {
                            title: 'Thiếu tinh thần trách nhiệm',
                            reasons: [
                                'Qua loa cho xong việc',
                            ]
                        }
                    ]
                }
            },
            {
                id: 3,
                val: ' standardService',
                icon: iconGroupSatisfied,
                detail: {
                    title: 'Dịch vụ tiêu chuẩn',
                    list: [
                        {
                            title: 'Chuyên nghiệp, chuẩn mực',
                            reasons: [
                                'Hòa nhã, ḷich sự, đúng mực trong giao tiếp, tương tác với đồng nghiệp',
                                'Luôn tôn trọng đồng nghiệp cho dù đồng nghiệp không đồng cấp hoặc ít tuổi hơn mình'
                            ]
                        },
                        {
                            title: 'Hợp tác ',
                            reasons: [
                                'Chủ động hợp tác trong công việc',
                            ]
                        },
                        {
                            title: 'Có tinh thần trách nhiệm',
                            reasons: [
                                'Luôn vì mục tiêu chung của Tập đoàn',
                            ]
                        }
                    ]
                }
            },
            {
                id: 4,
                val: 'goodService',
                icon: iconGroupSatisfidAlt,
                detail: {
                    title: 'Dịch vụ tốt',
                    list: [
                        {
                            title: 'Ân cần, chu đáo',
                            reasons: [
                                'Kiên nhẫn lắng nghe, thấu tình đạt lý',
                            ]
                        },
                        {
                            title: 'Có thái độ cầu thị',
                            reasons: [
                                'tiếp thu những nhận xét/góp ý/phàn nàn của khách hàng',
                                ' Phản hồi những góp ý/phàn nàn của khách hàng một cách lịch sự, chân thành, chuẩn mực và vẫn giữ hòa khí, mối quan hệ tốt với khách hàng'
                            ]
                        },
                        {
                            title: 'Sẵn sàng hợp tác',
                            reasons: [
                                'Thể hiện rõ thái độ tích cực, tinh thần khẩn trương phối hợp trong những tình huống khẩn/gấp',
                            ]
                        },
                        {
                            title: 'Có tinh thần trách nhiệm cao',
                            reasons: [
                                ' Đặt lợi ích của khách hàng lên hàng đầu',
                            ]
                        }
                    ]
                }
            },
            {
                id: 5,
                val: 'awsomeService',
                icon: iconGroupVerySatisfied,
                detail: {
                    title: 'Dịch vụ xuất sắc/vượt trội',
                    list: [
                        {
                            title: 'Niềm nở, nhiệt tâm',
                            reasons: [
                                'Chủ động trao đổi, chia sẻ, lắng nghe, thể hiện sự đồng cảm',
                                ' Khơi gợi được ý kiến của khách hàng, tạo dựng được sự tin cậy, tín nhiệm cao'
                            ]
                        },
                        {
                            title: 'Chủ động hợp tác',
                            reasons: [
                                'Tận tình chỉ dẫn hỗ trợ',
                            ]
                        },
                        {
                            title: 'Luôn luôn thể hiện tinh thần trách nhiệm cao',
                            reasons: [
                                'Luôn đặt lợi ích của khách hàng và mục tiêu chung của Tập đoàn lên hàng đầ đối với bất cứ yêu cầu cung cấp dịch vụ của khách hàng.',
                            ]
                        }
                    ]
                }
            },
        ]
    },
    quality: {
        title: 'Chất lượng công việc',
        dataItems: [
            {
                id: 1,
                val: 'teribleService',
                icon: iconGroup1Star,
                detail: {
                    title: 'Dịch vụ tồi tệ',
                    list: [
                        {
                            title: 'Hồ sơ/tài liệu',
                            reasons: [
                                'Làm mất mát, thất lạc hồ sơ/tài liệu gốc',
                            ]
                        },
                        {
                            title: 'Chuyên môn/nghiệp vụ',
                            reasons: [
                                'Cung cấp thông tin sai lệch hoặc không cập nhật do chuyên môn yếu, ảnh hưởng nghiêm trọng tới công việc, uy tín, quyết định của khách hàng',
                            ]
                        },
                        {
                            title: 'Không đưa ra giải pháp',
                            reasons: []
                        },

                    ]
                }
            },
            {
                id: 2,
                val: 'badService',
                icon:iconGroup2Star,
                detail: {
                    title: 'Dịch vụ kém',
                    list: [
                        {
                            title: 'Hồ sơ/tài liệu',
                            reasons: [
                                'Yêu cầu khách hàng cung cấp/bổ sung Hồ sơ/tài liệu lắt nhắt, nhiều lần, mỗi lần một yêu cầu khác',
                            ]
                        },
                        {
                            title: 'Chuyên môn/nghiệp vụ',
                            reasons: [
                                'Kết quả sản phẩm dịch vụ cung cấp không rõ ràng, không đầy đủ, lấp lửng nửa vời, không đúng trọng tâm yêu cầu',
                            ]
                        },
                        {
                            title: 'Đề xuất giải pháp không khả thi',
                            reasons: [
                                'Không mang tính thực tiễn',
                            ]
                        }
                    ]
                }
            },
            {
                id: 3,
                val: ' standardService',
                icon: iconGroup3Star,
                detail: {
                    title: 'Dịch vụ tiêu chuẩn',
                    list: [
                        {
                            title: 'Hồ sơ/tài liệu',
                            reasons: [
                                'Yêu cầu/hướng dẫn khách hàng cung cấp/bổ sung Hồ sơ/tài liệu đầy đủ trong 1 lần',
                            ]
                        },
                        {
                            title: 'Chuyên môn/nghiệp vụ: sản phẩm dịch vụ',
                            reasons: [
                                'Cung cấp rõ ràng, chính xác, đáp ứng đúng và đủ yêu cầu chuyên môn nghiệp vụ',
                            ]
                        },
                        {
                            title: 'Đề xuất giải pháp',
                            reasons: [
                                ' Phù hợp và khả thi ',
                            ]
                        }
                    ]
                }
            },
            {
                id: 4,
                val: 'goodService',
                icon: iconGroup4Star,
                detail: {
                    title: 'Dịch vụ tốt',
                    list: [
                        {
                            title: 'Hồ sơ/tài liệu',
                            reasons: [
                                'Kiên nhẫn lắng nghe, thấu tình đạt lý',
                            ]
                        },
                        {
                            title: 'Chuyên môn nghiệp vụ',
                            reasons: [
                                'Tư vấn/thẩm định/phản hồi/giải đáp rõ ràng, đầy đủ, minh bạch.',
                                ' Chủ động hỗ trợ các thông tin và nguồn lực cần thiết trên cơ sở nhận diện được các thách thức hiện tại'
                            ]
                        },
                        {
                            title: 'Chủ động tư vấn, đề xuất',
                            reasons: [
                                'các giải pháp tối ưu',
                            ]
                        },
                    ]
                }
            },
            {
                id: 5,
                val: 'awsomeService',
                icon: iconGroup5Star,
                detail: {
                    title: 'Dịch vụ xuất sắc/vượt trội',
                    list: [
                        {
                            title: 'Hồ sơ/tài liệu',
                            reasons: [
                                'Có đầy đủ các hướng dẫn/quy định về hồ sơ/tài liệu dể hiểu, rõ ràng; khách hàng có thể chủ động̣ tham khảo, tra cứu trước khi gửi yêu cầu cung cấp dịch vụ',
                            ]
                        },
                        {
                            title: 'Chuyên môn/nghiệp vụ',
                            reasons: [
                                'Sản phẩm dịch vụ cung cấp đảm bảo tính chính xác, mạch lạc, xúc tích, có khả năng hỗ trợ khách hàng ra các quyết định kịp thời, chính xác và hiệu quả.',
                            ]
                        },
                        {
                            title: 'Chủ động đề xuất các giải pháp tối ưu',
                            reasons: [
                                'Nhận diện các xu thế trong bối cảnh hiện tại chủ động đề xuất giải pháp tối ưu giúp cải tiến, rút gọn quy trình, nâng cao hiệu quả công việc của khách hàng.',
                                'Tư vấn cách thức giúp khách hàng có thể linh hoạt áp dụng, đưa ra được các giải pháp thấu tình, đạt lý....'
                            ]
                        }
                    ]
                }
            },
        ]
    },
};
export const comentDefault = {

    quality: [
        {
            value: 1,
            coment: 'Không hợp tác /n Vô trách nhiệm'
        },
        {
            value: 2,
            coment: 'Hợp tác miễn cưỡng /n Thiếu tinh thần trách nhiệm'
        },
        {
            value: 3,
            coment: 'Chủ động hợp tác trong công việc /n Có tinh thần trách nhiệm'
        },
        {
            value: 4,
            coment: 'Sẵn sàng hợp tác /n Có tinh thần trách nhiệm cao'
        },
        {
            value: 5,
            coment: 'Chủ động hợp tác /n Luôn luôn thể hiện tinh thần trách nhiệm cao'
        },
    ],
    attribute: [
        {
            value: 1,
            coment: 'Chất lượng tồi tệ /n Không đưa ra giải pháp'
        },
        {
            value: 2,
            coment: 'Chất lượng kém /n Không mang tính thực tiễn'
        },
        {
            value: 3,
            coment: 'Chất lượng tiêu chuẩn /n Phù hợp và khả thi'
        },
        {
            value: 4,
            coment: 'Chất lượng tốt/n Giải pháp đầy đủ'
        },
        {
            value: 5,
            coment: 'Chất lượng xuất sắc /n Giải pháp linh hoạt, tối ưu'
        },
    ]
};