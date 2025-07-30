import ButtonContainer from '@commons/Button/ButtonContainer';
import { renderIconLevel, showTypeWork } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { checkDateOver, convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, Typography } from '@material-ui/core';
import TableCell from '@mui/material/TableCell';
import React from "react";
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import PrioritizedComponent from '@commons/PrioritzedComponent';


export const TypeTable = {
    tree: 'tree',
    flat: 'flat'
}

export const columns =
    [
        {
            id: 20,
            title: 'uu_tien',
            key: 'is_priority',
            isClickRow:false,
            minWidth: 85,
            render: (row) => {
                return (
                    <PrioritizedComponent {...row}/>
                );
            },
        },
        {
            id: 2,
            title: 'loai',
            key: 'type',
            minWidth: 70,
            render: (row) => {
                const { type = {} } = row;
                const { code, name } = type;
                const typeWorkObj = showTypeWork(_.isObject(type) ? code : type);
                return (
                    <div>
                        <TableCellIcon isTypeWorkCell contentCell={name || type} iconCell={typeWorkObj?.icon} />
                    </div>
                );
            },
        },
        {
            id: 3,
            title: 'ma_cong_viec',
            key: 'name',
            minWidth: 150,
            render: (row) => {
                const history = useHistory();
                const handleChange = id => {
                    return history.push({
                        pathname: `${PATH_ROUTE.detailRequestNew}/${id}`,
                        state: { path_name:PATH_ROUTE.businessAwaitReview }
                    });
                }
                return (
                    <Box onClick={() => handleChange(row.id)} style={{ cursor: 'pointer' }}>
                        {row?.name ? row.name : ''}
                    </Box>
                );
            },
        },
        {
            id: 4,
            title: 'tieu_de',
            key: 'name_request',
            minWidth: 250,
        },
        {
            id: 5,
            title: 'phong_ban_xu_ly',
            key: 'assign_department',
            minWidth: 250,
            type: 'object'
        },
        {
            id: 6,
            title: 'deadline',
            key: 'deadline_date',
            minWidth: 150,
            render: (row) => {
            return (
                <Typography style={{fontSize: 14}}>
                    {row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}
                </Typography>
            );
            },
        },
        {
            id: 10,
            title: 'ngay_thuc_te_hoan_thanh',
            key: 'reality_date',
            minWidth: 200,
            render: (row) => {
                const colorOver = checkDateOver(row?.deadline_date,row?.actual_completion_date) < 0 ? {color:'#FF0000', fontSize: 14} : {fontSize: 14};
                return (
                  <Typography align="left" style={colorOver}>
                      {row?.actual_completion_date ? convertDateStringToLocal(row?.actual_completion_date) : ''}
                  </Typography>
                );
            },
        },
        {
            id: 12,
            title: 'nguoi_thuc_hien',
            key: 'user_id',
            minWidth: 150,
            render: (row) => {
                return (
                    <> 
                    {
                        row?.user_id?.name && row?.user_id?.avatar &&
                        <TableCellIcon hiddenTooltip={true} isAvatarCell contentCell={row.user_id.name} iconCell={row.user_id.avatar ? getAvatarUrl(row.user_id) : null} />
                    }
                    </>
                );
            },
        },
        {
            id: 13,
            title: 'muc_do',
            key: 'level',
            minWidth: 100,
            render: (row) => {
                const iconStyles = {
                    width: 10,
                    height: 20,
                };
                const { default_impact = {}, default_urgency = {} } = row;
                const impact_id = default_impact.code || default_impact;
                const urgency_id = default_urgency.code || default_urgency;

                return (
                    <>
                        <TableCellIcon
                            isLevelWorkCell
                            iconStyles={iconStyles}
                            listIconCell={renderIconLevel({
                                impact_id,
                                urgency_id,
                            })}
                        />
                    </>
                );
            },
        },
        {
            id: 14,
            title: 'danh_gia',
            key: 'rate',
            minWidth: 70,
            sticky: true,
            render: (data, handleClickActionHover) => {
                const { buttons } = data;

                return (
                    < >
                        {Array.isArray(buttons) && buttons?.length > 0 &&
                        <ButtonIcon buttonStyles={{zIndex: 0}} iconSvg={icons?.rateIcon} titleTooltip={buttons[0]?.name} onClick={() => handleClickActionHover(data)} />
                        }
                    </>
                );
            },
        },
    ];