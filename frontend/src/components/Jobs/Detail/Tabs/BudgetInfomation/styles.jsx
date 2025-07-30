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
    }
}));
