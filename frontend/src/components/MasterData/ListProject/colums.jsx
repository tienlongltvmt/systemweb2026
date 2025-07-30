import { getUserInfoAruze } from "@commons/storage";
import { PATH_ROUTE } from "@constants/pathRoute";
import { convertDateStringToLocal } from "@constants/shared";
import { actionGetDeatailProject } from "@services/actions/common";
import React from "react";
import { useDispatch } from "react-redux";
import { useHistory } from "react-router";
import ButtonIcon from '@commons/Button/ButtonIcon';
import icons from "@assets/icon";
import { Box, Checkbox } from "@material-ui/core";
import ActiveBoxComponent from '@commons/ActiveBoxComponent';

export const TypeTable = {
    tree: 'tree',
    flat: 'flat'
}

export const columns =
    [
        {
            id: 2,
            title: 'Mã dự án',
            key: 'code',
            minWidth: 150,
            render:(row) => {
                return <>{row?.code}</>
            }
        },
        {
            id: 3,
            title: 'Tên dự án',
            key: 'name',
            minWidth: 200,
            // isSortable: true,
            render:(row) => {
                return <>{row?.name}</>
            }
        },
        {
            id: 8,
            title: 'Tên dự án trên SAP ',
            key: 'name_sap',
            minWidth: 200,
            // isSortable: true,
            render:(row) => {
                return <>{row?.name_sap ?? ''}</>
            }
        },
        {
            id: 4,
            title: 'Loại dự án',
            key: 'type',
            minWidth: 200,
            render:(row) => {
                return <>{row?.type?.name ?? ''}</>
            }
        },
        {
            id: 5,
            title: 'Cấp dự án',
            key: 'level',
            minWidth: 150,
            // isSortable: true,
            render:(row) => {
                return <>{row?.level}</>
            }
        },
      
        {
            id: 6,
            title: 'Dự án cấp trên',
            key: 'parent_id',
            minWidth: 250,
            render:(row) => {
                return <>{row?.parent_id?.name ?? ''}</>
            }
        },
        {
            id: 7,
            title: 'Chủ đầu tư',
            key: 'investor_id',
            minWidth: 250,
            render:(row) => {
                return <>{row?.investor_id?.name ?? ''}</>
            }
        },
        // {
        //     id: 8,
        //     title: 'Chi nhánh chủ đầu tư',
        //     key: 'investor_branch_id',
        //     minWidth: 250,
        //     render:(row) => {
        //         return <>{row?.investor_branch_id?.name ?? ''}</>
        //     }
        // },
        {
            id: 9,
            title: 'Khu vực',
            key: 'state',
            minWidth: 150,
            render:(row) => {
                return <>{row?.region?.name}</>
            }
        },
        {
            id: 10,
            title: 'Fund Center',
            key: 'fund_center',
            minWidth: 150,
            render:(row) => {
                return <>{row?.fund_center ?? ''}</>
            }
        },
        {
            id: 15,
            title: 'Dùng cho hồ sơ',
            key: 'check_cms',
            minWidth: 150,
            render:(row) => {
                return(
                    <Box>                        
                        <Checkbox checked={row?.check_cms} readOnly={true}/>
                    </Box>
                )
            }
        },
        {
            id: 11,
            title: 'Trạng thái đồng bộ SAP',
            key: 'sync_sap',
            minWidth: 250,
            render:(row) => {
                return <>{row?.sync_sap ? 'Đã đồng bộ' : 'Chưa đồng bộ'}</>
            }
        },
        {
            id: 12,
            title: 'Trạng thái hiệu lực',
            key: 'active',
            minWidth: 170,
            render:(row) => {
                return (
                            <ActiveBoxComponent 
                                active={row?.active} 
                            />
                        );
            }
        },
        {
            id: 13,
            title: 'Ngày tạo',
            key: 'create_date',
            minWidth: 150,
            render:(row) => {
                return <>{convertDateStringToLocal(row?.create_date)}</>
            }
        },
        {
            id: 14,
            title: '',
            key: 'copy',
            minWidth: 70,
            sticky: true,
            render: (row) => {
                let history = useHistory();
                const dispatch = useDispatch();
                const userInfo =  getUserInfoAruze();
                const handleCloneProject = (event) => {
                    const { id } = event
                    let payload = {
                        login: userInfo?.login,
                        id: +id,
                        params: {},
                    }
                    dispatch(actionGetDeatailProject({
                      data: payload,
                      key: 'project.management',
                      method: 'get_detail_project',
                    }))
                    history.push(PATH_ROUTE.newProject);
                };
                return (
                    <ButtonIcon iconSvg={icons?.iconDuplicate} titleTooltip="Sao chép" onClick={() => handleCloneProject(row)} />
                );
            },
        },
    ];