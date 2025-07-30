import { makeStyles } from '@material-ui/core/styles';
import FONT_CONST from '@constants/fontSize';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    boxSecond: {
        gap: '24px',
        display: 'flex',
        flexDirection: 'column',
    },
    heading: {
        fontWeight: 500,
        fontSize: '18px',
        lineHeight: '21px',
        color: '#292D32',
        ...FONT_CONST,
    },
    listInfomation: {
        gap: '24px',
    },
    listGroup: {
        display: 'flex',
    },
    gridGroup: {
        gap: '14px',
        display: 'flex',
        flexDirection: 'column',
    },
    group: {
        gap: '12px',
        display: 'flex',
    },
    rootPanel: {
        gap: '24px',
        marginTop: 10,
    },
    Button: {
        minWidth: 108,
        height: 36,
        background: '#F6F6F9',
        border: '1px solid #E9E9EC',
        borderRadius: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        lineHeight: '16px',
        padding: '10px 16px',
        color: '#000',
        boxShadow: 'unset',
        ...FONT_CONST,
        '& .MuiButton-label': {
            gap: 8,
        },
    },
    buttonUploadFile: {
        width: 124,
        boxShadow: 'unset',
        height: 36,
        background: '#6DA0FF',
        border: 'none',
        outline: 'none',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        lineHeight: '16px',
        padding: '10px 16px',
        color: '#ffffff',
        ...FONT_CONST,
        '& .MuiButton-label': {
            gap: 8,
        },
    },
    boxUploadFile: {
        width: '100%',
        height: 80,
        padding: '22px 16px',
        display: 'flex',
        alignItems: 'center',
        background: '#F9F9FB',
        borderRadius: '4px',
    },
    rootInfomation: {
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '6px',
    },
    boxHeading: {
        display: 'flex',
        justifyContent: ' space-between',
        alignItems: 'center',
        '& .MuiTypography-root': {
            fontWeight: 500,
            fontSize: '14px',
            lineHeight: '16px',
            color: '#292D32',
            ...FONT_CONST,
        },
        '& .MuiFormControlLabel-root': {
            arginRight: 0,
        },
    },
    listInfomationAdditional: {
        gap: 24,
        display: 'flex',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
    },
    gridSelect:{
        "& .MuiBox-root":{
            marginBottom:6,
        }
    },
    rootTable: {
        borderRadius: 10,
        '& .MuiPaper-root': {
            boxShadow:
                '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32);',
            borderRadius: 10,
        },
        '& .MuiTableContainer-root':{
            borderRadius:10,
            overflowX: 'auto',
            overflowY: 'auto',
        },
        '& .MuiTable-root': {
            borderCollapse: 'collapse',
            marginTop: 0
        }
    },
    TableHead: {
        '& .MuiTableCell-root': {
            textTransform: 'uppercase',
            background: "#F9F1DA",
            fontStyle: 'normal',
            fontWeight: '600',
            fontSize: '12px',
            color: '#794F20',
        }
    },
    TableBody: {
        '& .MuiTableCell-root': {
            borderBottom: '1px solid #DDDDDD !important',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#393A5C',
            height:44,
        },
    },
    tableRow: {
        '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.action.hover,
        },
          // hide last border
          '&:last-child td, &:last-child th': {
            border: 0,
        },
    },
    bodyRow: {
        "& .MuiTableCell-root":{
            verticalAlign: "top !important",
        }
    },
    rootFileUpload: {
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginBottom: 12,
        height: 48,
        borderBottom: '1px dashed #E6E8EC',
        gap: 8,
    },
    groupName: {
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        width:'80%',
        boxOrient: "vertical",
        lineClamp:2,
        wordBreak: "break-all",
        overflow: "hidden",
        textOverflow:'ellipsis',
    },
    groupInfo: {
        display: 'flex',
        gap: 6,
    },
    titleFileName: {
        fontSize: 14,
        lineHeight: '20px',
        color: '#000000',
        fontFamily: 'Noto Sans,sans-serif',
    },
    name: {
        fontSize: 12,
        lineHeight: '14px',
        color: '#828282',
        fontFamily: 'Noto Sans,sans-serif',
        position: 'relative',
        '&::before': {
            content: '',
            display: 'block',
            position: 'absolute',
            zIndex: 10000,
            fontsize: '1rem',

            borderRadius: '50%',
            width: '4px',
            height: '4px',
            color: '#828282',
        },
    },
    time: {
        fontSize: 12,
        lineHeight: '14px',
        color: '#828282',
        fontFamily: 'Noto Sans,sans-serif',
    },
    GroupAction: {
        display: 'flex',
        justifyContent: 'flex-end',
        flex: 1,
        gap: 37,
    },
    titleDowndload: {
        fontSize: 14,
        lineHeight: '20px',
        color: '#2772FF',
        fontWeight: 500,
        fontFamily: 'Noto Sans,sans-serif',
    },
    titleDelete: {
        fontSize: 14,
        lineHeight: '20px',
        color: '#EB5757',
        fontWeight: 500,
        fontFamily: 'Noto Sans,sans-serif',
    },
    uploadFileImage: {
        height: 24,
        width: 24,
    },
    textFile: {
        color: 'rgb(74, 144, 226) !important',
        textDecoration: 'underline',
        cursor: 'pointer',
    },
    listFileModal: {
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        width: '100%',
    },
    textFileModal: {
        color: '#4A90E2',
    },
    iconFile: {
        width: 20,
        height: 20,
    },
    list: {
        display: 'flex ',
        justifyContent: 'space-between',
        width: '100%',
    },
    groupList:{
        display:'flex',
        alignItems:'center',
        gap:4
    },
    gridSelect:{
        "& .MuiBox-root":{
            marginBottom:6,
        }
    },
    divUpload:{
        display:'flex',
        gap:16,
        alignItems:'center'
    },
    warningText:{
        fontStyle: "italic",
        fontSize: "14px",
        lineHeight: "20px",
        color: "#BDBDBD",
    },
    divExclude:{
        display:'flex',
        gap:8
    },
    textExclude:{
        color: "#000000"
    },
    boxSelect:{
        "& .MuiTypography-root":{
            marginBottom: 0
        }
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 14,
        marginTop: 0,
    },
}));
