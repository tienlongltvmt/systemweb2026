import { PATH_ROUTE } from '@constants/pathRoute';
import { Box, TableCell, Typography } from '@material-ui/core';
import React from 'react';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';

export const columns = [
    {
        id: 1,
        title: 'ky_danh_gia',
        key: 'periodRating',
        minWidth: 250,
        render: (row) => {
            const history = useHistory();
            const handleChange = (id) => {
                return history.push({
                    pathname: `${PATH_ROUTE.listVocRating}/${id}`,
                });
            };
            return (
                <Box onClick={() => handleChange(row.id)} style={{ cursor: 'pointer' }}>
                    {row?.period_id ? row?.period_id.name : ''}
                </Box>
            );
        },
    },
    {
        id: 2,
        title: 'nguoi_danh_gia',
        key: 'userRating',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.employee_id ? row?.employee_id.name : ''}</Box>;
        },
    },
    {
        id: 3,
        title: 'trang_thai',
        key: 'status',
        minWidth: 150,
        render: (row) => {
            const isDoneRated =
                row?.children?.every(
                    (e) =>
                        e.ignore ||
                        (!e.ignore &&
                            e.score_attitude > 0 &&
                            e.score_performance > 0 &&
                            e.score_quality > 0)
                ) && row?.state?.value === 'in_progress';
            const styleStatus = (data) => {
                switch (data) {
                    case 'new':
                        return styleStatusNew;
                    case 'in_progress':
                        return styleStatusDoing;
                    default:
                        return styleStatusDone;
                }
            };
            const styleTextStatus = (data) => {
                switch (data) {
                    case 'new':
                        return styleTextNew;
                    case 'in_progress':
                        return styleTextDoing;
                    default:
                        return styleTextDone;
                }
            };
            const stylePointStatus = (data) => {
                switch (data) {
                    case 'new':
                        return stylePointNew;
                    case 'in_progress':
                        return stylePointDoing;
                    default:
                        return stylePointDone;
                }
            };
            return (
                <>
                    {row?.period_id ? (
                        <Box
                            style={isDoneRated ? styleStatusDoing : styleStatus(row?.state?.value)}
                        >
                            <Box
                                style={
                                    isDoneRated
                                        ? stylePointDoing
                                        : stylePointStatus(row?.state?.value)
                                }
                            ></Box>
                            <Typography
                                style={
                                    isDoneRated
                                        ? styleTextDoing
                                        : styleTextStatus(row?.state?.value)
                                }
                            >
                                {isDoneRated ? 'Đã đánh giá' : row?.state ? row?.state?.string : ''}
                            </Typography>
                        </Box>
                    ) : (
                        <></>
                    )}
                </>
            );
        },
    },
    {
        id: 4,
        title: 'loai_phieu',
        key: 'level',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.level ? row?.level?.string : ''}</Box>;
        },
    },
    // {
    //     id: 5,
    //     title: 'Số đơn vị được đánh giá',
    //     key: 'countDoneRating',
    //     minWidth: 250,
    //     render: (row) => {
    //         return <Box>{row?.count_assessment_detail ? `${row?.count_done_assessment_detail}/${row?.count_assessment_detail}` : ''}</Box>;
    //     },
    // },
    {
        id: 6,
        title: 'don_vi_duoc_danh_gia',
        key: 'departmentRating',
        minWidth: 250,
        render: (row) => {
            return <Box>{row?.target_department_id ? row?.target_department_id.name : ''}</Box>;
        },
    },
    {
        id: 7,
        title: 'diem_chat_luong',
        key: 'pointQuality',
        minWidth: 150,
        render: (row) => {
            return <Box align='right'>{row?.target_department_id && row?.score_quality}</Box>;
        },
    },
    {
        id: 8,
        title: 'diem_toc_do',
        key: 'pointSpeed',
        minWidth: 150,
        render: (row) => {
            return <Box align='right'>{row?.target_department_id && row?.score_performance}</Box>;
        },
    },
    {
        id: 9,
        title: 'diem_thai_do',
        key: 'pointAttitude',
        minWidth: 150,
        render: (row) => {
            return <Box align='right'>{row?.target_department_id && row?.score_attitude}</Box>;
        },
    },
];

const styleStatus = {
    width: 'fit-content',
    minWidth: 88,
    height: '24px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 10px',
};

const styleText = {
    fontSize: '12px',
    fontWeight: 500,
};

const stylePoint = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    marginRight: '5px',
};

const styleStatusNew = {
    ...styleStatus,
    background: '#FCEBD9',
};

const styleTextNew = {
    ...styleText,
    color: '#F29D41',
};

const stylePointNew = {
    ...stylePoint,
    background: '#F29D41',
};

const styleStatusDoing = {
    ...styleStatus,
    background: '#E0EBFD',
};

const styleTextDoing = {
    color: '#1954C5',
    ...styleText,
};

const stylePointDoing = {
    ...stylePoint,
    background: '#1954C5',
};

const styleStatusDone = {
    ...styleStatus,
    background: '#D8E6DF',
};

const styleTextDone = {
    color: '#3A845D',
    ...styleText,
};

const stylePointDone = {
    ...stylePoint,
    background: '#3A845D',
};
