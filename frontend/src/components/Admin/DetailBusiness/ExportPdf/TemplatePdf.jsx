import React , { useMemo } from 'react';
import useStyles from './styles';
import {
    Document, Page, Text, View,
    StyleSheet, Font, Image, Ta
} from '@react-pdf/renderer';
import { colors } from '@constants/colors';
import TimeNewRomanRegular from './FontPublic/SVN-TimesNewRoman.ttf';
import TimeNewRomanBold from './FontPublic/SVN-TimesNewRomanBold.ttf';
import TimeNewRomanItalic from './FontPublic/SVN-TimesNewRomanItalic.ttf';
import TimeNewRomanItalicBold from './FontPublic/SVN-TimesNewRomanBoldItalic.ttf';
import { styles } from './styleSheetTemplate';
import { logos } from '@assets/index';
import { readNumberToText, convertFormatMoneyDotted } from '@commons/utils';
import ReactDOMServer from 'react-dom/server';
import ReactHtmlParser from 'html-react-parser';
import { icons } from '@assets';
Font.register({
    family: 'timeNewRoman-regular',
    format: 'truetype',
    src: TimeNewRomanRegular,
    fontStyle: 'normal',
    fontWeight: 'normal'
});

Font.register({
    family: 'timeNewRoman-bold',
    format: 'truetype',
    src: TimeNewRomanBold,
    fontStyle: 'normal',
    fontWeight: 'normal'
});

Font.register({
    family: 'timeNewRoman-bold-italic',
    src: TimeNewRomanItalicBold,
    // fontStyle: 'italic',
    fontWeight: 'normal'
});

Font.register({
    family: 'timeNewRoman-regular-italic',
    src: TimeNewRomanItalic,
    // fontStyle: 'italic',
    fontWeight: 'normal'
});

const TemplatePdf = (props) => {
    const { listSubTask, dataDetailApprovedInfo,
        dataWorkExtend, generalInfo, convertDateStringToTextDate,
        renderStatusRequest, budgetAmount, renderTextHtml,dataDetail,data,
    } = props;

        const renderNameRequest = () =>{
            if(dataDetail){
                if(dataDetail?.parent_id && dataDetail?.parent_id.name ){
                    if(dataDetail?.parent_id?.name ){
                            return `${dataDetail?.parent_id?.name}`
                    }
                }else{
                    if(dataDetail?.name ){
                            return `${dataDetail?.name}`
                    }
                }
            }
        }


        const total = useMemo(() => {
            const result =
            data?.fund_lines?.length > 0 ? data?.fund_lines.map((item) => item?.amount_fund).reduce((p, c) => p + c) : 0;
            return result;
        }, [data]);

        const totalBudget = useMemo(() => {
            const result =
            Array.isArray(data?.fund_lines) &&
            data?.fund_lines?.length > 0 &&
            data?.fund_lines?.filter((item) => item?.excluded === true)?.map((item) => item?.amount_fund)?.length > 0
                ? data?.fund_lines
                    .filter((item) => item?.excluded === true)
                    .map((item) => item?.amount_fund)
                    .reduce((p, c) => p + c)
                : 0;
            return result;
        }, [data]);

        const totalBudgetOut = useMemo(() => {
            return total - totalBudget;
        }, [total, totalBudget]);

        const totalAdvance = useMemo(() => {
            const result =
            data && data?.fund_lines?.length > 0
                ? data?.fund_lines.map((item) => item?.amount_advance).reduce((p, c) => p + c)
                : 0;
            return result;
        }, [data]);

        const totalBudgetFund = useMemo(() => {
            const result = Array.isArray(data?.fund_lines) &&
            data?.fund_lines?.length > 0 && data?.fund_lines.map((item) => item?.amount_related_fund)?.length > 0
                ? data?.fund_lines.map((item) => item?.amount_related_fund).reduce((p, c) => p + c)
                : 0;data
            return result;
        }, [data]);

        const totalBudgetFundOut = useMemo(() => {
            return total - totalBudgetFund;
        }, [total, totalBudgetFund]);

        const attibuteName = Array.isArray(dataDetail?.attribute_value) && dataDetail?.attribute_value?.length > 0 ?  dataDetail?.attribute_value.find(i=>i.attribute.id === 16)?.name : '';
        return (
        <Document>
            <Page size='A4'
                style={styles.page}>
                <View render={({ pageNumber, totalPages }) => (
                    pageNumber !== totalPages && pageNumber !== 1 && (
                        <View style={styles?.wrapPageLine} />
                    )
                )} fixed />
                <View
                    style={styles?.containerPage} >
                    <View style={styles?.viewRowHead}>
                        <View style={styles?.viewDepartment}>
                            <Image
                                style={styles?.logoSZ11} src={logos?.logoSZBig} />
                            <View style={styles?.viewInfoDepartment}>
                                <Text style={styles?.txtVNSlogan2}>ZZZ GROUP</Text>
                                <Text style={styles?.txtDepartmentName}>{generalInfo?.partner_department_id ? generalInfo?.partner_department_id : generalInfo?.author_department_id}</Text>
                                <Text style={styles?.txtCodeRequest}>Mã tờ trình:   <Text style={styles?.txtCodeRequestBold}>{renderNameRequest()}</Text></Text>
                            </View>
                        </View>
                        <View style={styles?.viewVietnam}>
                            <View style={styles?.viewNationalSlogan}>
                                <Text style={styles?.txtVNSlogan}>CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</Text>
                                <Text style={styles?.txtVNSlogan2}>Độc lập – Tự do – Hạnh phúc</Text>
                            </View>
                            <View style={styles?.viewCreatedDate}>
                                <Text style={styles?.txtDepartmentName}>{convertDateStringToTextDate()}</Text>
                            </View>
                        </View>
                    </View>
                    <View style={styles?.viewHeaderPDF}>
                            <View style={styles?.viewText}>
                            <Text style={styles?.txtTitle}>TỜ TRÌNH</Text>
                            </View>
                         {
                             dataDetailApprovedInfo.closed &&
                             <View style={styles?.viewImage}>
                             <Image
                             style={styles?.logoApproved}
                              src={logos?.logoApproved} />
                              </View>
                         }
                    </View>
                    <View style={styles?.viewStatus}>
                        <Text style={styles?.txtFieldStatus}>Trạng thái hồ sơ: </Text>
                        <Text style={styles?.txtValueStatus}>{renderStatusRequest()}</Text>
                    </View>
                    <View style={styles?.viewStatus}>
                        <Text style={styles?.txtFieldStatus}>Tên hồ sơ:</Text>
                        <Text style={styles?.txtValueNameRequest}>{dataDetailApprovedInfo?.name ? `${dataDetailApprovedInfo?.name_request}`.toUpperCase() : ''}</Text>
                    </View>
                    <View style={styles?.viewStatus}>
                        <Text style={styles?.txtFieldStatus}>Đơn vị trình: </Text>
                        <Text style={styles?.txtValueStatus}> {generalInfo?.partner_department_id ? generalInfo?.partner_department_id : generalInfo?.author_department_id}</Text>
                    </View>
                    <View style={styles?.viewStatus}>
                        <Text style={styles?.txtFieldStatus}>Loại hồ sơ: </Text>
                        <Text style={styles?.txtValueStatus}>{attibuteName || ''}</Text>
                    </View>
                    <View style={[styles.table, styles?.tableSubmit]}>
                        <View style={styles.tableRow}>
                            <View style={[styles?.tableCol, styles.tableColContentSubmit]}>
                                <Text style={styles.txtValueStatus}>Ngân sách</Text>
                            </View>
                            <View style={[styles?.tableCol, styles.tableColValueBudget]}>
                                {
                                    data.fund_lines?.length > 0 && 
                                    <>
                                 <View style={[styles.viewBudget, { paddingBottom: 5 }]}>
                                     <Text style={[styles.txtBudget]}>Tổng giá trị trong ngân sách:</Text>
                                     <Text style={[styles.txtBudgetMoney]}>
                                    {totalBudget  ? `${convertFormatMoneyDotted(totalBudget)} VNĐ` : '0 VNĐ'}
                                    </Text>    
                                 </View>   
                                 <View style={[styles.viewBudget, { paddingBottom: 5 }]}>
                                     <Text style={[styles.txtBudget]}>Tổng giá trị ngoài ngân sách:</Text>
                                     <Text style={[styles.txtBudgetMoney]}>
                                    {totalBudgetOut  ? `${convertFormatMoneyDotted(totalBudgetOut)} VNĐ` : '0 VNĐ'}
                                    </Text>    
                                 </View>   
                                 <View style={[styles.viewBudget, { paddingBottom: 5 }]}>
                                     <Text style={[styles.txtBudget]}>Tổng ngân sách cần chi:</Text>
                                     <Text style={[styles.txtBudgetMoney]}>
                                    {total  ? `${convertFormatMoneyDotted(total)} VNĐ` : '0 VNĐ'}
                                    </Text>    
                                 </View>   
                                 <View style={[styles.viewBudget, { paddingBottom: 5 }]}>
                                     <Text style={[styles.txtBudget]}>Gía trị tạm ứng lũy kế:</Text>
                                     <Text style={[styles.txtBudgetMoney]}>
                                    {totalAdvance  ? `${convertFormatMoneyDotted(totalAdvance)} VNĐ` : '0 VNĐ'}
                                    </Text>    
                                 </View>   
                                {
                                dataWorkExtend?.related_fund_id && 
                                <>
                                  <View style={[styles.viewBudget, { paddingBottom: 5 }]}>
                                     <Text style={[styles.txtBudget]}>Gía trị ngân sách đã duyệt lũy kế:</Text>
                                     <Text style={[styles.txtBudgetMoney]}>
                                    {totalBudgetFund  ? `${convertFormatMoneyDotted(totalBudgetFund)} VNĐ` : '0 VNĐ'}
                                    </Text>    
                                 </View>   
                                  <View style={[styles.viewBudget, { paddingBottom: 5 }]}>
                                     <Text style={[styles.txtBudget]}>Tổng ngân sách chênh lệch:</Text>
                                     <Text style={[styles.txtBudgetMoney]}>
                                    {totalBudgetFundOut  ? `${convertFormatMoneyDotted(totalBudgetFundOut)} VNĐ` : '0 VNĐ'}
                                    </Text>    
                                 </View>   
                                </>
                                }
                                </>
                                }
                              
                            </View>
                        </View>
                        <View style={styles.tableRow}>
                            <View style={[styles?.tableCol, styles.tableColContentSubmit]}>
                                <Text style={styles.txtValueStatus}>Nội dung trình</Text>
                            </View>
                            <View style={[styles?.tableCol, styles.tableColValueSubmit]}
                            >
                                <Text style={{overflow:'hidden',  textOverflow: "clip",fontFamily: 'timeNewRoman-regular' ,fontSize:'12px'}}>
                                    {/* {dataDetailApprovedInfo?.request_text_html} */}
                                    {renderTextHtml}
                                </Text>                              
                            </View>
                        </View>
                    </View>

                   

                    <Text style={{...styles?.txtReference,margin:'  1rem 0'}} >
                        Ý kiến của các bên liên quan:
                    </Text>
                    <View style={styles.table}>
                        {/* TableHeader */}
                        <View style={styles.tableRow}>
                            <View style={[styles?.tableCol, styles.tableColUserName]}>
                                <Text style={[styles.textHeader,styles.textUser]}>Người cho ý kiến</Text>
                            </View>
                            <View style={[styles.tableCol, styles?.tableColDepartment]}>
                                <Text style={styles.textHeader}>Phòng ban</Text>
                            </View>
                            <View style={[styles.tableCol, styles?.tableColStep]}>
                                <Text style={styles.textHeader}>Bước</Text>
                            </View>
                            <View style={[styles.tableCol, styles?.tableContent]}>
                                <Text style={styles.textHeader}>Nội dung</Text>
                            </View>
                        </View>
                        {/* TableContent */}
                        {
                            listSubTask && Array.isArray(listSubTask) &&
                            listSubTask.length > 0 &&
                            listSubTask.map(item => {
                                return(
                                    <>
                                    {
                                    Array.isArray(item.listSubTask) && item.listSubTask.sort((a, b) => a.step - b.step).map((task)=>{
                                            return(
                                                <RowData {...task} parent_department={item?.name}/>
                                            )
                                        })
                                    }
                                    </>
                                )
                            })
                        }
                    </View>
                    <Text style={styles?.txtThanks}>
                        Trân trọng kính trình!</Text>
                    <Text style={styles?.txtCEO}>
                        * Ý kiến phê duyệt của CBLĐ:
                    </Text>
                    <View style={styles?.lineDotted} /><View style={styles?.lineDotted} />
                    <View style={styles?.lineDotted} /><View style={styles?.lineDotted} />

                    <View style={styles?.viewApprove}>
                        <Text style={styles?.txtApprove}>PHÊ DUYỆT CỦA CÁN BỘ LÃNH ĐẠO</Text>
                    </View>
                </View>
                <Text style={styles.pageNumber} />
                <View render={({ pageNumber, totalPages }) => (
                    pageNumber !== totalPages && (
                        <View style={styles?.wrapPageLine} />
                    )
                )} fixed />
            </Page>
        </Document>
    );
};
export default TemplatePdf;

const RowData = (props) => {
    const { user_name = ' ', position, user,
    state, reason_validation ,parent_department,name_request,category,done_reason,wait_done_reason,parent_id
    } = props;
        const renderStylesItem = (type) => {
            switch (type) {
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
    
        const htmlParser = (dataHtml) => {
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
                                    {item.map((i,index) => {
                                           const styleCustom = i.style
                                           const styleChildren = i.childrenStyle
                                           const isItalicBold = i.type.includes('strong') && i.type.includes('em')
                                           const isBudgetAdvance = parent_id.name_request === "Trình tạm ứng ngân sách";

                                        if(isBudgetAdvance){
                                            const styleSpan = {...styles.txtNormal,...styleCustom,...styleChildren}
                                            return <Text style={styleSpan}> {i.text}</Text>
                                        }
                                        if (i.type.includes('li') && i.text !== " ") {
                                            const styleLi ={...styles.txtItalic,...styleCustom,...styleChildren}
                                            return <Text style={styleLi}> {'       '} • {i.text}</Text>
                                        }else if(isItalicBold){

                                            const styleIB = {...styles.txtItalicBold,...styleCustom,...styleChildren}
                                            return <Text style={styleIB}> {i.text}</Text>
                                        }
                                        else if (i.type.includes('strong')) {
                                            const styleStrong = {...styles.txtBold,...styleCustom,...styleChildren}
                                            return <Text style={styleStrong}> {i.text}</Text>
                                        }
                                         else if (i.type.includes('em')) {
                                            const styleEm = {...styles.txtItalic,...styleCustom,...styleChildren}
                                            return <Text style={styleEm}> {i.text}</Text>
                                        }else if(i.type.includes('span') || i.type.includes('p')){
                                            const styleSpan = {...styles.txtNormal,...styleCustom,...styleChildren}
                                            return <Text style={styleSpan}> {i.text}</Text>
                                        }
                                        else{
                                            const styleDefault = {...styleText(i.type),...styleCustom,...styleChildren}
                                            return <Text style={styleDefault}>{i.text === '\n' ? '\n' : i.text}</Text>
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
                        style:Object?.props?.style ? Object?.props?.style : Object?.props?.children?.style ,
                        childrenStyle:Object?.props?.children?.props?.style
                    }

                    return mappingTreeStyle(childrenTmp.props.children, oldVal, listElement)
                } else {
                    const oldValueTmp = {
                        type: [...oldValue?.type, Object?.type ?? ''],
                        text: '',
                        style:Object?.props?.style,
                        childrenStyle:Object?.props?.children?.props?.style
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
    const content =
        reason_validation !== '' && done_reason === '' && wait_done_reason === ''
          ? reason_validation
          : done_reason !== '' && reason_validation === '' && wait_done_reason === ''
          ? done_reason
          : wait_done_reason !== '' && reason_validation === '' && done_reason === ''
          ? wait_done_reason
          : '';
    const textValdation = htmlParser(content);  
    return (
        <View style={styles.tableRow}>
            <View style={[styles?.tableCol, styles.tableColValueUserName]}>
                <Text style={styles.txtBody}>
                    {user && user?.name ?  user?.name : ''}
                </Text>
                <Text style={styles.txtBodyPosition}>
                    {position ? position: ''}
                </Text>
            </View>
            <View style={[styles?.tableCol, styles.tableColValueDepartment]}>
                <Text style={styles.txtBody}>{parent_department || ' '}</Text>
            </View>
            <View style={[styles?.tableCol, styles.tableColStep]}>
                <Text style={styles.txtBody}>{category && category?.name ? category?.name : ''}</Text>
            </View>
            <View style={[styles?.tableCol, styles.tableValueContent]}>
               {textValdation}
            </View>
        </View>
    );
};

const stylesheet = {
    // clear margins for all <p> tags
    p: {
        margin: 0,
    },
    strong: {
        fontSize: 12, fontFamily: 'timeNewRoman-bold',
    },
    b: {
        fontSize: 10,
        color: 'red'
    }
};
