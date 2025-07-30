import { makeStyles } from '@material-ui/core/styles';
import FONT_CONST from '@constants/fontSize';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    rootTable: {
        borderRadius: 10,
        '& .MuiPaper-root': {
            boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32);',
            borderRadius: 10,
        },
        '& .MuiTableContainer-root': {
            borderRadius: 10,
            overflowX: 'auto',
            overflowY: 'hidden',
        },
        '& .MuiTable-root': {
            borderCollapse: 'collapse',
            marginTop: 0,
        },
    },
    TableHead: {
        '& .MuiTableCell-root': {
            textTransform: 'uppercase',
            background: '#F9F1DA',
            fontStyle: 'normal',
            fontWeight: '600',
            fontSize: '12px',
            color: '#794F20',
        },
    },
    TableBody: {
        '& .MuiTableCell-root': {
            borderBottom: '1px solid #DDDDDD !important',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#393A5C',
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
        '& .MuiTableCell-root': {
            verticalAlign: 'top !important',
        },
    },
    groupCondition: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    boxCondition: { width: 200 },
    listItemCondition: {
        display: 'flex',
        gap: 8,
        height: 36,
    },
    boxItem: {
        display: 'flex',
        gap: 8,
    },
    btn:{
        minWidth: 24,
        width: 24,
        height: 24,
        borderRadius: "50%",
        background: "#DCDCDC",
    },
    boxButtonAdd:{
        "& .MuiButton-root":{
            minWidth:'24px !important'
        }
    },
    statusActionValidated: {
        backgroundColor: '#cbf5cd',
        color: '#0eab38',
        height: 36,
        width: 80,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
      },
      statusActionExpire: {
        backgroundColor: '#f5d2d0',
        color: '#e82f25',
        height: 36,
        width: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
      },
    actionUnActive:{
        width: 120,
        height: 36,
        display: "flex",
        alignItems: "center",
        borderRadius: 10,
        justifyContent:" center",
        backgroundColor: "#D8D8D8",
        color: "#343434",
        cursor:'pointer',
    },
    actionActive:{
        width: 120,
        height: 36,
        display: "flex",
        alignItems: "center",
        borderRadius: 10,
        justifyContent:" center",
        backgroundColor: "#D8D8D8",
        color: "#343434",
        cursor:'pointer',
    },
    boxAvatar:{
        display:'flex',
        gap:8
    },
    avatar:{
        "& img":{
            height:24,
            width:24,
            borderRadius:'50%'
        }
    }
}));
