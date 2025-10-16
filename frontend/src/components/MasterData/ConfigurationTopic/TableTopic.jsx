import CustomizedTable from '@commons/CustomizedTable';
import React, { useMemo } from 'react';
import { convertDateStringToLocal } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import icons from '@assets/icon';
import useStyles from './styles';
import { useHistory, useLocation } from 'react-router';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';
import TruncatedTooltipText from '@components/Jobs/JobLookup/TruncatedTooltipText';

const TableTopic = props => {
    const {selected, setSelected, dataSource, isHasCheckbox, setOrder, order, setOrderBy, orderBy, filterWork, isLoading} = props;
    const classes = useStyles();
    const history = useHistory();
    const location = useLocation();

    const columns = useMemo(() => {
        return [
            {
                id: 2,
                title: 'Mã chức năng nhiệm vụ',
                key: 'code',
                minWidth: 215,
                isSortable: true,
                render: (row) => {
                    const fullText = row?.code || '';
                    return (
                        <TruncatedTooltipText
                            fullText={fullText}
                            maxLine={3}
                        >
                            {fullText}
                        </TruncatedTooltipText>
                    );
                },
            },
            {
                id: 3,
                title: 'Tên chức năng nhiệm vụ',
                key: 'name',
                minWidth: 250,
                isSortable: true,
                render: (row) => {
                    const fullText = row?.name || '';
                    return (
                        <TruncatedTooltipText
                            fullText={fullText}
                            maxLine={3}
                        >
                            {fullText}
                        </TruncatedTooltipText>
                    );
                },
            },
            {
                id: 4,
                title: 'Nhóm chức năng',
                key: 'service_name',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const fullText = row?.service_ids?.map(item => item.name).join(', ') || '';
                    return (
                        <TruncatedTooltipText
                            fullText={fullText}
                            maxLine={3}
                        >
                            {fullText}
                        </TruncatedTooltipText>
                    );
                },
            },
            {
                id: 5,
                title: 'Mã loại công việc',
                key: 'category_ids',
                minWidth: 160,
                render: (row) => {
                    const fullText = row?.category_ids.join(', ') || '';
                    return (
                        <TruncatedTooltipText
                            fullText={fullText}
                            maxLine={3}
                        >
                            {fullText}
                        </TruncatedTooltipText>
                    );
                },
            },
            {
                id: 6,
                title: 'Mã thuộc tính',
                key: 'attribute_ids',
                minWidth: 150,
                render: (row) => {
                    const fullText = row?.attribute_ids.join(', ') || '';
                    return (
                        <TruncatedTooltipText
                            fullText={fullText}
                            maxLine={3}
                        >
                            {fullText}
                        </TruncatedTooltipText>
                    );
                },
            },
            {
                id: 7,
                title: 'Ngày hiệu lực',
                key: 'project_id',
                minWidth: 230,
                render: (row) => {
                    const newTimeSplitFrom = row?.active_from ? row?.active_from.split("-") : '';
                    const newTimeSplitTo = row?.active_to ? row?.active_to.split("-") : '';
                
                    const dateActiveForm = Array.isArray(newTimeSplitFrom) && newTimeSplitFrom?.length > 0 ?  `${newTimeSplitFrom[2]}/${newTimeSplitFrom[1]}/${newTimeSplitFrom[0]}`:''
                    const dateActiveTo = Array.isArray(newTimeSplitTo) && newTimeSplitTo?.length > 0 ?  `${newTimeSplitTo[2]}/${newTimeSplitTo[1]}/${newTimeSplitTo[0]}`:''
                    return <>{row?.active_from && row?.active_to
                        ? `${dateActiveForm} ~ ${dateActiveTo}`
                        : dateActiveForm
                        ? dateActiveForm
                        : dateActiveTo
                        ? dateActiveTo
                        : ''}</>;
                },
            },
            {
                id: 8,
                title: 'Trạng thái',
                key: 'state',
                minWidth: 150,
                render: (row) => {
                    return (
                                <ActiveBoxComponent 
                                    active={row?.active} 
                                />
                            );
                },
            },
            {
                id: 9,
                title: 'Người tạo',
                key: 'create_uid',
                minWidth: 170,
                isSortable: true,
                render: (row) => {
                    const fullText = row?.create_uid?.name || '';
                    return (
                        <TruncatedTooltipText
                            fullText={fullText}
                            maxLine={3}
                        >
                            {fullText}
                        </TruncatedTooltipText>
                    );
                },
            },
            {
                id: 10,
                title: 'Ngày tạo',
                key: 'create_date',
                minWidth: 150,
                isSortable: true,
                render: (row) => {
                    return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
                },
            },
            {
                id: 11,
                title: 'Hành động',
                key: 'action',
                sticky: true,
                minWidth: 70,
                render: (row) => {
                    return (
                        <>
                                <img
                                    src={icons.iconEditWorkFlow}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                    onClick={() =>
                                        history.push({
                                            pathname: `${PATH_ROUTE.configurationTopic}/${row.id}`,
                                            state: { item:row, filterWork, urlPrev: location.pathname },
                                        })
                                    }
                                />
                            </>
                    );
                },
            },
        ];
    }, [dataSource, filterWork])

    return (
            <CustomizedTable 
                columns={columns}
                dataSource={dataSource}
                isHasCheckbox={isHasCheckbox}
                selected={selected}
                setSelected ={setSelected}
                setOrder={setOrder}
                order={order}
                orderBy={orderBy} 
                setOrderBy={setOrderBy}
                isLoading={isLoading}
                checkboxHeaderWidth="56px"
                checkboxHeaderAlign="center"
            />
    )
}

export default TableTopic;