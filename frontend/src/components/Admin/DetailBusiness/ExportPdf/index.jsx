import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Box, Typography } from '@material-ui/core';

import TemplatePdf from './TemplatePdf';
import ReactPDF, { PDFDownloadLink, PDFViewer, Text, View , Tabel } from '@react-pdf/renderer';
import { useSelector } from 'react-redux';
import useStyles from './styles';
import { styles } from './styleSheetTemplate';
import { icons } from '@assets/index';
import { convertDatetimeToDate, showIconUrgency } from '@commons/utils';
import ReactHtmlParser from 'html-react-parser';

const ExportPdfComponent = (props) => {
    const { listSubTaskSort ,styleBtn }= props
    const dataChild = useSelector(state=>state?.work?.dataWorkDetailV2);
    const dataParent = useSelector(state=>state?.work?.dataParentDetail);
    const dataDetailApprovedInfo =   dataParent?.DATA?.children?.length > 0  ? dataParent.DATA : dataChild
    const dataDetail = useSelector(s=>s.work.dataWorkDetail)
    const dataWorkExtend = useSelector(state => state?.work?.dataWorkDetailContent);
    const classes = useStyles();
    const [isClick, setIsClick] = useState(false);

    const preventMultiClick = () => {
        setIsClick(true);
        setTimeout(() => {
            setIsClick(false);
        }, 2000);
    };

    const convertDateStringToTextDate = () => {
        if (dataDetailApprovedInfo && dataDetailApprovedInfo?.create_date) {
            const date = dataDetailApprovedInfo?.create_date.split(" ");

            const arrayDate = Array.isArray(date)  && date?.length > 0 ? date[0].split("-") : [];
            
            return `Ngày ${arrayDate[2]} tháng ${arrayDate[1]} năm ${arrayDate[0]}`
        }
        return `Ngày ... tháng ... năm ...`
    }
    const renderStatusRequest = () => {
        const generalInfo = dataWorkExtend?.general_info
        if (generalInfo) {
            const dataUrgency = showIconUrgency(generalInfo?.urgency_id)
            return dataUrgency.label
        }
    };

    const calculateBudget = () => {
        const budgetInfo = dataWorkExtend?.budget
        if (budgetInfo && Array.isArray(budgetInfo) && budgetInfo.length > 0) {
            let totalBudget = 0
            budgetInfo.map(item => {
                totalBudget += item?.budget_amount
            })
            return totalBudget
        }
        return false
    }

    const renderStylesItem = (type) => {
        switch (type) {
            case 'h2':
                
            case 'p':
                return styles.txtNormal
            case 'strong':
                return styles.txtBold
            case 'em':
                return styles.txtItalic
            case 'ul':
                return styles.txtNormal
            case "li":
                return styles.txtLi
            case "h2":
                return styles.txtH2
            default:
                return styles.txtNormal
        }
    }

    const styleText = (type) => {
        const styles = []
        for (let i = 0; i < type.length; i++) {
            styles.push(renderStylesItem(type[i]))
        }
        return styles
    }
    const htmlParser = () => {

        const dataHtml = dataDetail?.request_text_html
        if (dataHtml) {
            const parsedHtml = ReactHtmlParser(dataHtml);
            const listData = []
            if (parsedHtml && Array.isArray(parsedHtml)) {
                parsedHtml.map(item => {
                    const data = mappingTreeStyle(item)
                    listData.push(data)
                })
            } else {
                const data = mappingTreeStyle(parsedHtml)
                listData.push(data)
            }
            return listData.map(item => 
                {
                    return(
                            <Text>
                                {item.map(i => {
                                       const styleCustom = i.style
                                       const styleChildren = i.childrenStyle

                                    if (i.type.includes('li') && i.text !== " ") {
                                        return <Text style={{...styles.txtNormal,...styleCustom,...styleChildren}}> {'       '} • {i.text}</Text>
                                    } else if (i.type.includes('em')) {
                                        return <Text style={{...styles.txtItalic,...styleCustom,...styleChildren}}> {i.text}</Text>
                                    }else if(i.type.includes('strong')){
                                        return <Text style={{...styles.txtItalicBold,...styleCustom,...styleChildren}}> {i.text}</Text>
                                    }else if(i.type.includes('span')){
                                        return <Text style={{...styles.txtNormal,...styleCustom,...styleChildren}}> {i.text}</Text>
                                    }
                                    else{
                                        return <Text style={{...styleText(i.type),...styleCustom,...styleChildren}}>{i.text === '\n' ? '\n' : i.text}</Text>
                                    }
                                }
                                )}
                            </Text>
                    )
                }
            )
        }
    }
    function mappingTreeStyle(Object, oldValue = { type: [], text: '',style:{},childrenStyle:{}}, oldList = []) {
        const listElement = oldList
        const childrenTmp = (Object?.props?.children !== null && Object?.props?.children) ?? Object
       
        
        if (childrenTmp && typeof childrenTmp === 'object') {
            if (childrenTmp && typeof childrenTmp.props === 'object') {
                const oldVal = {
                    type: [...oldValue?.type, Object?.type, childrenTmp?.type, childrenTmp.props?.type],
                    text: '',
                    style:Object?.props?.style,
                    childrenStyle:Object?.props?.children?.props?.style
                }
                return mappingTreeStyle(childrenTmp.props.children, oldVal, listElement)
            } else {
                const oldValueTmp = {
                    type: [...oldValue?.type, Object?.type ?? ''],
                    text: '',
                    style:Object?.props?.style,
                    childrenStyle:Object?.props?.children?.style
                }
                childrenTmp.map(item => {
                    return mappingTreeStyle(item, oldValueTmp, listElement)
                })
            }
        }
        else {
            if (childrenTmp !== undefined && childrenTmp !== null && childrenTmp.length < 1) {
                listElement.push({
                    type: [],
                    text: '\n'
                })
            } else {
                if (childrenTmp === false) {
                    listElement.push({
                        type: [...oldValue?.type, Object?.type],
                        text: '\n'
                    })  
                } else {
                    listElement.push({
                        type: [...oldValue?.type, Object?.type],
                        text: childrenTmp,
                        style:oldValue?.style? oldValue.style : {},
                        childrenStyle:oldValue?.childrenStyle? oldValue.childrenStyle : {},
                    })
                }

            }
        }
        return listElement
    }
    const renderFileDownload = () =>{
        if(dataDetailApprovedInfo){
            if(dataDetailApprovedInfo?.parent_id && dataDetailApprovedInfo?.parent_id.id && dataDetailApprovedInfo?.parent_id.name ){
                if(dataDetailApprovedInfo?.parent_id?.name && dataDetailApprovedInfo?.parent_id?.name_request ){
                    return `${dataDetailApprovedInfo?.parent_id?.name}_${dataDetailApprovedInfo?.parent_id?.name_request}.pdf`
                    }else if(dataDetailApprovedInfo?.parent_id?.name) {
                        return `${dataDetailApprovedInfo?.parent_id?.name}.pdf`
                    }else {
                        return `${dataDetailApprovedInfo?.parent_id?.name_request}.pdf`
                }
            }else{
                if(dataDetailApprovedInfo?.name && dataDetailApprovedInfo?.name_request ){
                    return `${dataDetailApprovedInfo?.name}_${dataDetailApprovedInfo.name_request}.pdf`
                    }else if(dataDetailApprovedInfo?.name) {
                        return `${dataDetailApprovedInfo?.name}.pdf`
                    }else {
                        return `${dataDetailApprovedInfo?.name_request}.pdf`
                }
            }
        }
    }
    return (
        <>
        <PDFDownloadLink document={<TemplatePdf
            listSubTask={listSubTaskSort}
            dataWorkExtend={dataWorkExtend}
            generalInfo={dataWorkExtend?.general_info}
            budgetAmount={calculateBudget()}
            convertDateStringToTextDate={convertDateStringToTextDate}
            renderStatusRequest={renderStatusRequest}
            renderTextHtml={htmlParser()}
            dataDetailApprovedInfo={dataDetailApprovedInfo}
            dataDetail={dataDetailApprovedInfo}
            data={dataDetail}
        />}
            fileName={renderFileDownload()}
            style={{
                textDecoration: 'none',
                pointerEvents: isClick ? 'none' : 'auto',
                opacity: isClick ? 0.7 : 1,
                display: 'table',
                margin: 'auto'
            }}
        >
            <div style={{
                width: '100%', display: 'flex',
                justifyContent: 'center'
            }}>
                <Box  className={classes?.boxDownload} style={{backgroundColor:styleBtn.backgroundColor,border:styleBtn.border}}>
                    <Typography className={classes?.txtDownload} style={{color:styleBtn.color}}>Tải tờ trình</Typography>
                </Box>
            </div>
        </PDFDownloadLink>
        </>
        // <>
        //     <PDfTemplate
        //         listSubTask={dataDetailApprovedInfo?.list_subtask}
        //         dataDetailApprovedInfo={dataDetailApprovedInfo}
        //         dataWorkExtend={dataWorkExtend}
        //         generalInfo={dataWorkExtend?.general_info}
        //         budgetAmount={calculateBudget()}
        //         convertDateStringToTextDate={convertDateStringToTextDate}
        //         renderStatusRequest={renderStatusRequest}
        //         renderTextHtml={htmlParser()}
        //     />
        // </>
        // <PDFViewer>
        //     <TemplatePdf
        //         listSubTask={dataDetailApprovedInfo?.list_subtask}
        //         dataDetailApprovedInfo={dataDetailApprovedInfo}
        //         dataWorkExtend={dataWorkExtend}
        //         generalInfo={dataWorkExtend?.general_info}
        //         budgetAmount={calculateBudget()}
        //         convertDateStringToTextDate={convertDateStringToTextDate}
        //         renderStatusRequest={renderStatusRequest}
        //         renderTextHtml={htmlParser()}
        //     />
        // </PDFViewer>
    );
};
export default ExportPdfComponent;