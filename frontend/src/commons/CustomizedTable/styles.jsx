import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';
import { FONT_CONST } from '@constants/fontSize';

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
            overflowX: 'auto',
            overflowY: 'auto',
        },
        '& .MuiTable-root': {
            width: 'calc(100% - 2px)',
        },
    },
    TableHead: {
        '& .MuiTableCell-root': {
            background: '#F2F6FA',
            borderBottom: '1px solid #E3E3E3 !important',
            fontStyle: 'normal',
            fontWeight: '600',
            fontSize: '14px',
            lineHeight: '14px',
            color: '#151515',
            height: 40,
            padding: '0 16px',
            borderRight: ' 1px solid #FFFFFF',
            // "&:last-child": {
            //     borderRight:'none',
            //     borderRadius: "0 10px 0 0"
            // },
            // "&:first-child": {
            //     borderRadius: "10px 0 0 0"
            //   }
        },
        '& .MuiTableCell-root .MuiCheckbox-root': {
            padding: 2,
        },
        '& .MuiTableCell-root .cbx': {
            width: 22,
            height: 22,
            boxSizing: 'border-box',
            borderRadius: 8,
            background: '#fff',
            border: '1px solid #E3E3E3',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
        },
        '& .MuiTableCell-root .cbx--checked': {
            background: '#fff',
            borderColor: '#005FAF',
            color: '#005FAF', // màu của CheckIcon
        },
    },
    cellTableSort: {
        '& .MuiTypography-root': {
            background: '#F2F6FA',
            fontStyle: 'normal',
            fontWeight: '600',
            fontSize: '14px',
            lineHeight: '14px',
            color: '#151515',
        },
    },
    TableBody: {
        '& .MuiTableCell-root': {
            borderBottom: '1px dashed #E3E3E3 !important',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#393A5C',
            height: 44,
            zIndex: '1 !important',
            // hidden body if scroll
        },
        '& .MuiTableCell-root .MuiCheckbox-root': {
            padding: 2,
        },
        '& .MuiTableCell-root .cbx': {
            width: 22,
            height: 22,
            boxSizing: 'border-box',
            borderRadius: 8,
            background: '#fff',
            border: '1px solid #E3E3E3',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
        },
        '& .MuiTableCell-root .cbx--checked': {
            background: '#fff',
            borderColor: '#005FAF',
            color: '#005FAF',
        },
    },
    tableCell: {
        '.css-1ex1afd-MuiTableCell-root': {
            padding: '0px 16px 0px 0px !important',
        },
        '.css-y8ay40-MuiTableCell-root': {
            padding: '0px !important',
        },
        padding: 0,
    },
    selectedRow: {
        background: '#EAEBEE',
        border: '1px dashed #E3E3E3',
        '& .MuiTableCell-root': {
            fontFamily: 'Roboto',
            color: '#222222',
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '20px',
        },
    },
    tableRow: {
        '&:hover': {
            backgroundColor: '#FFEDED !important',
        },
        '& .MuiTableCell-root': {
            padding: '10px 16px',
        },
    },
    tableRowChild: {
        '&:hover': {
            backgroundColor: '#F2F6FA !important',
        },
        '& .MuiTableCell-root': {
            padding: '10px 16px',
        },
    },
    evenRow: {
        '& .MuiTableCell-root': {
            background: '#F4F4F4',
            borderBottom: '1px dashed #E3E3E3',
        },
    },
}));
