import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';
import { FONT_CONST } from '@constants/fontSize';

export default makeStyles((theme) => ({
    rootTable: {
        borderRadius: 0,
        '& .MuiPaper-root': {
            boxShadow: 'none !important',
            borderRadius: 0,
            border: '0 !important',
            outline: '0 !important',
            backgroundImage: 'none',
        },
        '& .MuiTableContainer-root': {
            borderRadius: 0,
            overflowX: 'auto',
            overflowY: 'auto',
            border: '0 !important',
            outline: '0 !important',
            boxShadow: 'none !important',
            backgroundImage: 'none',
        },
        '& .MuiTable-root': {
            width: '100%',
            border: '0 !important',
            outline: '0 !important',
            boxShadow: 'none !important',
        },
    },
    TableHead: {
        background: '#F2F6FA',
        '& .MuiTableCell-root': {
            background: 'inherit',
            borderBottom: 'none !important',
            fontStyle: 'normal',
            fontWeight: '600',
            fontSize: '14px',
            lineHeight: '14px',
            color: '#151515',
            height: 56,
            padding: '0 16px',
            borderRight: ' 1px solid #F2F6FA',
            
        },
        '& .MuiTableRow-root': {
            background: 'inherit',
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
        '&.open': {
            backgroundColor: '#E6EFF7 !important'
        },
        '& .MuiTableCell-root': {
            padding: '14.5px 16px',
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
    childHeaderRow: {
        background: '#F2F6FA',
        '& .MuiTableCell-root': {
            background: '#F2F6FA',
            borderBottom: '1px solid #E3E3E3 !important',
            fontWeight: 600,
            color: '#151515',
        },
    },
    evenRow: {
        '& .MuiTableCell-root': {
            background: '#F4F4F4',
            borderBottom: '1px dashed #E3E3E3',
        },
    },
}));
