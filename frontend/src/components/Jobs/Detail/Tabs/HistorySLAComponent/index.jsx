import noDataSLA from '@assets/icon/noDataSLA.svg';
import ButtonOutLine from '@commons/Button/ButtomOutline';
import TableConfiguration from '@components/Admin/configuration/TableConfiGuration';
import { convertDateStringToLocal, convertDateToFormat } from '@constants/shared';
import { TableCellIcon } from '@helpers';
import { TableCell, TableRow } from '@material-ui/core';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { colums, nameColumns } from './colums';
import useStyles from './styles';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import { colors } from '@constants/colors';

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

    const renderStatus = (state) => {
        switch (state) {
            case 'refuse':
                return <div className={classes.statusRefuse}>
                    <p className={classes.statusRefuseText}>Từ chối</p>
                </div>
            case 'app':
                return <div className={classes.statusApp}>
                    <p className={classes.statusAppText}>Phê duyệt</p>
                </div>
            default:
                return <div className={classes.statusDefault}>
                    <p className={classes.statusDefaultText}>Chờ duyệt</p>
                </div>
        }
    };

    return (
        <>
            {dataRow && dataRow.length > 0 ? (
                // <div>
                //     <TableConfiguration
                //         hasCheckBox={false}
                //         dataTable={dataRow}
                //         columns={columns}
                //         nameColumns={nameColumns}
                //         tableRow={tableRow}
                //         selected={selected}
                //         setSelected={setSelected}
                //         isShowPaging={false}
                //     />
                // </div>
                dataRow.map((item) => {
                    return (
                        <div className={classes.historySLAContainer}>
                            <img src={item?.user_id?.avatar} />
                            <div className={classes.historySLAContainerInfo}>
                                <div className={classes.historySLAContainerInfoHeader}>
                                    <div className={classes.historySLAContainerInfoHeaderName}>
                                        <p className={classes.titleName}>{item?.user_id?.name}</p>
                                        <p className={classes.positionName}>Chưa có position</p>
                                    </div>
                                    <div className={classes.historySLAContainerInfoHeaderDate}>
                                        <p>{convertDateStringToLocal(item?.recommend_date, 'DD/MM/YYYY')}</p>
                                        {renderStatus(item?.state?.code)}
                                    </div>
                                </div>
                                <div className={classes.historySLAContainerInfoDetail}>
                                    <div className={classes.historyDeadlineContainer}>
                                        <div className={classes.historyDeadlineItem}>
                                            <p className={classes.historyDeadlineItemTitle}>Deadline cũ: </p>
                                            <p className={classes.historyDeadlineItemValue}>
                                                {convertDateStringToLocal(item?.old_deadline_date, 'DD/MM/YYYY HH:mm')}
                                            </p>
                                        </div>
                                        <img />
                                        {/* <div className={classes.historyDeadlineItem}>
                                            <p className={classes.historyDeadlineItemTitle}>Định mức thời hạn cũ: </p>
                                            <p className={classes.historyDeadlineItemValue}>{item?.request_sla}</p>
                                        </div> */}
                                    </div>
                                    <img />
                                    <div className={classes.historyDeadlineContainer}>
                                        <div className={classes.historyDeadlineItem}>
                                            <p className={classes.historyDeadlineItemTitle}>Deadline mới: </p>
                                            <p className={classes.historyDeadlineItemValue}>
                                                {convertDateStringToLocal(item?.deadline_date, 'DD/MM/YYYY HH:mm')}
                                            </p>
                                        </div>
                                        {/* <div className={classes.historyDeadlineItem}>
                                            <p className={classes.historyDeadlineItemTitle}>Định mức thời hạn mới: </p>
                                            <p className={classes.historyDeadlineItemValue}>{item?.recommend_sla}</p>
                                        </div> */}
                                    </div>
                                </div>
                                {
                                    item?.state?.code == 'app' ?
                                        <div className={classes.historySLAContainerInfoDetailItem}>
                                            <div className={classes.ItemContent}>
                                                <img src={icons.iconQuote} />
                                                <div dangerouslySetInnerHTML={{ __html: item?.name }} />
                                            </div>
                                            {
                                                item?.app_user_id?.id &&
                                                <div className={classes.AppUserContent}>
                                                    <img src={item?.app_user_id?.avatar} />
                                                    <p>{item?.app_user_id?.name}</p>
                                                    <p>Đã duyệt</p>
                                                </div>
                                            }
                                        </div>
                                        : item?.state?.code == 'refuse' ?
                                        <>
                                            <div className={classes.historySLAContainerInfoDetailItem}
                                            style={{marginBottom: 16}}>
                                                <div className={classes.ItemContent}>
                                                    <img src={icons.iconQuoteRed} />
                                                    <div className={classes.errorTextReason} dangerouslySetInnerHTML={{ __html: item?.reason_reject }} />
                                                </div>
                                                {
                                                    item?.app_user_id?.id &&
                                                    <div className={classes.AppUserContent}>
                                                        <img src={item?.app_user_id?.avatar} />
                                                        <p>{item?.app_user_id?.name}</p>
                                                        <p className={classes.statusAppText}>Đã duyệt</p>
                                                    </div>
                                                }
                                            </div>
                                            <div className={classes.historySLAContainerInfoDetailItem}>
                                                <div className={classes.ItemContent}>
                                                    <img src={icons.iconQuote} />
                                                    <div dangerouslySetInnerHTML={{ __html: item?.name }} />
                                                </div>
                                                {
                                                    item?.user_id?.id &&
                                                    <div className={classes.AppUserContent}>
                                                        <img src={item?.user_id?.avatar} />
                                                        <p>{item?.user_id?.name}</p>
                                                    </div>
                                                }
                                            </div>
                                        </>
                                        :
                                        <div className={classes.historySLAContainerInfoDetailItem}>
                                            <div className={classes.ItemContent}>
                                                <img src={icons.iconQuote} />
                                                <div dangerouslySetInnerHTML={{ __html: item?.name }} />
                                            </div>
                                        </div>
                                }
                                {
                                    item?.button?.length > 0 && <div className={classes.actionButton}>
                                        {
                                            item?.button.includes('refuse') && <Button
                                                variant='outline'
                                                onClick={() => handleActionNew('refuse', item.id)}
                                                textColor={colors.redC1}
                                                style={{
                                                    border: '1px solid #EE0000'
                                                }}
                                            >
                                                {t('tu_choi')}
                                            </Button>
                                        }
                                        {
                                            item?.button.includes('approve') && <Button
                                                variant='fill'
                                                onClick={() => handleActionNew('approve', item.id)}
                                            >
                                                Duyệt
                                            </Button>
                                        }
                                    </div>
                                }
                            </div>
                        </div>
                    );
                })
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
