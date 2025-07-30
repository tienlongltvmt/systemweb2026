
import { StyleSheet } from '@react-pdf/renderer';
import { colors } from '@constants/colors';

export const styles = StyleSheet.create({
    page: {
        backgroundColor: colors?.white,
        paddingTop: 35,
        paddingBottom: 65,
        paddingHorizontal: 35
    },
    containerPage: {
        width: '100%',
        flexDirection: 'column',
        backgroundColor: colors?.white
    },
    table: {
        display: 'table', width: 'auto',
        overflow:"hidden",
        borderStyle: 'solid', borderWidth: 0.5,
        borderColor: colors?.black,
        // borderCollapse:'collapse',
        // borderColor:'red',
       borderBottomWidth: 0,
       marginTop:16,
    },
    tableSubmit: {
        marginTop: 10
    },
    tableRow: {
        overflow:"hidden",
        margin: 'auto', flexDirection: 'row'
    },
    wrapPageLine: {
        width: '100%', height: 1, backgroundColor: colors?.black
    },
    tableCol: {
        borderStyle: 'solid',
        borderWidth: 0.5,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: colors?.black,
        // borderColor:'blue',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '5px',
        overflow:"hidden",

    },
    tableColUserContent: {
        borderStyle: 'solid',
        borderWidth: 0.5,
        borderLeftWidth: 0,
        // borderColor:'green',
        borderColor: colors?.black,
        borderTopWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        padding: '5px 10px 5px 10px'
    },
    tableColContentSubmit: {
        width: '18%', flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        padding: '5px 10px 10px 12px'
    },
    tableColValueBudget: {
        width: '82%', flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        padding: '0px 10px 5px 10px'

    },
    tableColValueSubmit: {
        width: '82%', flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        padding: '5px 10px 10px 12px'
    },
    tableColUserName: {
        width: '27%',
        borderStyle: 'solid',
        borderWidth: 0.5,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: colors?.black,
        // borderColor:'blue',
        // flexDirection: 'column',
        justifyContent:'flex-end',
        alignItems: 'center',
        // padding: '0px 5px 5px 5px'
    },
    tableColValueUserName: {
        width: '27%',
        borderStyle: 'solid',
        borderWidth: 0.5,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: colors?.black,
        // borderColor:'blue',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '0px 5px 5px 5px',
    },
    tableColDepartment: {
        width: '24%',
        alignItems: 'center',

    },
    tableColValueDepartment: {
        width: '24%',
        alignItems: 'flex-start',

    },
    tableColStep: {
        width: '15%',
    },
    tableContent: {
        width: '35%'
    },
    tableValueContent: {
        width: '35%',
        alignItems: 'flex-start',
    },
    lineDotted: {
        width: '100%',
        height: '6mm',
        borderBottom: 1.5,
        borderColor: 'black',
        borderStyle: 'dotted'
    },
    viewApprove: {
        width: '100%',
        height: '50mm',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'flex-start'
    },
    txtBody: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular'
    },
    txtBodyPosition:{
            fontSize: 10,
            fontFamily: 'timeNewRoman-regular-italic',
    },
    txtReference: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
        paddingTop: 30,
        paddingBottom: 5,
        paddingLeft: 2
    },
    textHeader: {
        fontSize: 12, fontWeight: 400,
        fontFamily: 'timeNewRoman-bold'
    },
    txtThanks: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
        padding: '3px 20px 8px 25px'
    },
    txtCEO: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-bold',
        padding: '0px 0px 0px 10px'
    },
    txtApprove: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-bold',
        padding: '30px 0px 10px 10px'
    },
    txtNameRequest: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
        color: colors?.black
    },
    txtCodeRequest: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
        color: colors?.black
    },
    viewRowHead: {
        width: '100%', flexDirection: 'row',
        alignItems: 'flex-start'
    },
    viewStatus: {
        width: '100%', flexDirection: 'row',
        paddingLeft: 2,
        paddingBottom: 8
    },
    viewDepartment: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        width: '40%'
    },
    viewVietnam: {
        flexDirection: 'column',
        width: '60%',
    },
    viewNationalSlogan: {
        width: '100%',
        flexDirection: 'column',
        alignItems: 'center'
    },
    viewCreatedDate: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingTop: 30
    },
    viewInfoDepartment: {
        width: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: '5mm'
    },
    txtTitle: {
        fontSize: 20, fontFamily: 'timeNewRoman-bold',
        alignSelf: 'center',
        paddingBottom: 30,
        paddingTop: 20
    },
    txtVNSlogan2: {
        fontSize: 12, fontFamily: 'timeNewRoman-bold',
        textDecoration: 'underline',
        textDecorationStyle: 'solid',
        textDecorationColor: colors?.black,
        paddingBottom: 8
    },
    txtDepartmentName: {
        fontSize: 12, fontFamily: 'timeNewRoman-regular',
        paddingBottom: 8
    },
    txtCodeRequest: {
        fontSize: 12, fontFamily: 'timeNewRoman-regular',
    },
    txtCodeRequestBold: {
        fontSize: 12, fontFamily: 'timeNewRoman-bold',
    },
    txtVNSlogan: {
        fontSize: 12, fontFamily: 'timeNewRoman-bold'
    },
    logoSZ11: {
        width: '30mm', height: '24mm',
    },
    logoApproved:{
        width:'34mm',
        height:'12mm',
        borderRadius:2
    },
    txtFieldStatus: {
        width: '35mm',
        fontSize: 12, fontFamily: 'timeNewRoman-regular',
    },
    txtValueStatus: {
        fontSize: 12, fontFamily: 'timeNewRoman-regular',
    },
    txtBudget: {
        fontSize: 12, fontFamily: 'timeNewRoman-regular',
        textAlign: 'left',
        width:'35%'
    },
    txtBudgetMoney:{
        fontSize: 12, fontFamily: 'timeNewRoman-regular',
        textAlign: 'right',
        width:"21%",
    },
    txtBudgetText: {
        fontSize: 12, fontFamily: 'timeNewRoman-bold',
        textAlign: 'left'
    },
    txtValueNameRequest: {
        fontSize: 12, fontFamily: 'timeNewRoman-bold',
    },
    pageNumber: {
        position: 'absolute',
        fontSize: 12,
        bottom: 30,
        left: 0,
        right: 0,
        textAlign: 'center',
        color: 'grey',
    },
    txtNormal: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
    },
    txtBold: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-bold'
    },
    txtItalic: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular-italic',
    },
    txtItalicBold: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-bold-italic',
    },
    txtLi: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
        marginLeft: 30
    },
    txtUnderline: {
        fontSize: 12,
        fontFamily: 'timeNewRoman-regular',
        textDecoration: 'underline'
    },
    txtH2:{
        fontSize:21,
        fontFamily: 'timeNewRoman-regular',
    },
    viewHeaderPDF:{
        display:'flex',
        width:'100%',
       
        flexDirection: 'row',
    },
    viewText:{
        width:'60%',
        flexDirection:'row',
        justifyContent:'flex-end',
    },
    viewImage:{
        flex:'1',
        justifyContent:'flex-end',
        flexDirection:'row',
        paddingBottom: 30,
        paddingTop: 15
    },
    viewBudget:{
        flexDirection:'row',
        width:'100%',
    }
});

