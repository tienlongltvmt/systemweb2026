import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    rootTable: {
        borderRadius: 10,
        '& .MuiPaper-root': {
            boxShadow:
                '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32);',
            borderRadius: 10,
        },
        '& .MuiTableContainer-root': {
            borderRadius: 10,
            overFlow: 'auto',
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
            zIndex: 100,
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
            zIndex: 1,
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
            // verticalAlign: 'top !important',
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
    btn: {
        minWidth: 24,
        width: 24,
        height: 24,
        borderRadius: '50%',
        background: '#DCDCDC',
    },
    boxButtonAdd: {
        '& .MuiButton-root': {
            minWidth: '24px !important',
        },
    },
    statusActionValidated: {
        backgroundColor: '#E0EBFD',
        color: '#1954C5',
        height: 24,
        width: 160,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '16px',
        fontSize: 12,
        lineHeight: '14px',
        fontWeight: 600,
        position: 'relative',
        '&::before': {
            content: '""',
            position: 'absolute',
            left: 6,
            zIndex: 10,
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#1954C5',
        },
    },
    statusActionExpire: {
        backgroundColor: '#FCEBD9',
        color: '#794F20',
        height: 24,
        width: 205,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
        fontSize: 12,
        lineHeight: '14px',
        fontWeight: 600,
        position: 'relative',
        '&::before': {
            content: '""',
            position: 'absolute',
            left: 6,
            zIndex: 10,
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#794F20',
        },
    },
}));
