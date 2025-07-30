import noDataSLA from '@assets/icon/noDataSLA.svg';
import ButtonOutLine from '@commons/Button/ButtomOutline';
import TableConfiguration from '@components/Admin/configuration/TableConfiGuration';
import { convertDateStringToLocal } from '@constants/shared';
import { TableCellIcon } from '@helpers';
import { TableCell, TableRow } from '@material-ui/core';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { colums, nameColumns } from './colums';
import useStyles from './styles';

const HistorySLAComponent = (props) => {
    const classes = useStyles();
    const { handleButtonApproveHistorySLA, handleButtonRejectHistorySLA, dataSource } = props;
    const [selected, setSelected] = React.useState([]);
    const { t } = useTranslation();
    const [columns, setColumns] = React.useState([]);
    const styleCustomOutlineApprove = {
        padding: '10px 10px !important',
        border: '1px solid #007FFF',
        width: 120,
        height: 30,
        marginLeft: 0,
        color: '#007FFF',
    };
    const styleCustomOutlineReject = {
        padding: '10px 10px !important',
        border: '1px solid #EB5757',
        width: 120,
        height: 30,
        marginLeft: 10,
        color: '#EB5757',
    };

    const dataRow = dataSource?.offer_list;

    const tableRow = (item, isItemSelected, labelId, handleClick) => {
        return (
            <TableRow
                className={classes.TableRowData}
                hover
                onClick={(event) => handleClick(event, item.id)}
                role="checkbox"
                aria-checked={isItemSelected}
                tabIndex={-1}
                selected={isItemSelected}
            >
                <TableCell align="left" style={{ padding: 0 }}>
                    {convertDateStringToLocal(item.recommend_date) || false}
                </TableCell>
                <TableCell align="left">{item.user_id.name || false}</TableCell>
                <TableCell align="left">{item.app_user_id.name || false}</TableCell>
                <TableCell align="left">
                    {convertDateStringToLocal(item.old_deadline_date) || false}
                </TableCell>
                <TableCell align="left">{item.request_sla || false}</TableCell>
                <TableCell align="left">
                    {convertDateStringToLocal(item.deadline_date) || false}
                </TableCell>
                <TableCell align="left">{item.recommend_sla || false}</TableCell>
                <TableCell align="left">{item.name || false}</TableCell>
                <TableCell align="left">{item.reason_reject || false}</TableCell>
                <TableCell align="left">
                    <TableCellIcon
                        isShowWithCode={true}
                        contentCell={t('trang_thai')}
                        propsStatus={{ ...item.state }}
                        isStatusCell
                    />
                </TableCell>
                <TableCell
                    align="left"
                    style={{ position: 'sticky', right: 0, background: '#FFFF' }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                        }}
                    >
                        {item?.button?.length > 0 &&
                            item.button.map((ele) => {
                                return (
                                    <ButtonOutLine
                                        title={ele === 'refuse' ? t('tu_choi') : t('phe_duyet')}
                                        style={renderStyle(ele)}
                                        onClick={() => handleActionNew(ele, item.id)}
                                    />
                                );
                            })}
                    </div>
                </TableCell>
            </TableRow>
        );
    };

    useEffect(() => {
        if (dataSource?.offer_list?.length > 0) {
            const newArray = dataSource?.offer_list.filter((item) => item?.button?.length > 0);
            if (newArray?.length > 0) {
                setColumns(colums);
            } else {
                setColumns(colums.filter((item) => item?.id !== 'action_sla'));
            }
        }
    }, []);
    const renderStyle = (code) => {
        if (code === 'refuse') return styleCustomOutlineReject;
        return styleCustomOutlineApprove;
    };
    const handleActionNew = (code, id) => {
        if (code === 'refuse') return handleButtonRejectHistorySLA(id);
        return handleButtonApproveHistorySLA(id);
    };
    return (
        <>
            {dataRow && dataRow.length > 0 ? (
                <div>
                    <TableConfiguration
                        hasCheckBox={false}
                        dataTable={dataRow}
                        columns={columns}
                        nameColumns={nameColumns}
                        tableRow={tableRow}
                        selected={selected}
                        setSelected={setSelected}
                        isShowPaging={false}
                    />
                </div>
            ) : (
                <div className={classes.noDataBox}>
                    <img src={noDataSLA} className={classes.noData} alt="" />
                    <div className={classes.noDataText}>{t('chua_co_de_xuat_nao')}</div>
                </div>
            )}
        </>
    );
};

export default HistorySLAComponent;
