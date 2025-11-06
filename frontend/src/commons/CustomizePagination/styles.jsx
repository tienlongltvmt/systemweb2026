import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    textDefault: {
        color: '#000',
    },
    root: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        display: 'flex',
        justifyContent: 'space-between',
        width: '100%',
        alignsItem: 'center',
        padding: 8,
        gap:8,
        flexWrap: 'wrap',
        '& .MuiPagination-root': {
            marginBottom: 0,
        },
        '& .MuiOutlinedInput-notchedOutline': {
            border: '1px solid #D8D8D8',
            borderRadius: 10,
        },
        '& .custom-select__menu':{
            overflow:'hidden'
        },
        '& .custom-select__menu-list':{
            overflowY:'auto',
            maxHeight: '120px'
        }
    },
    rootPagination: {
        justifyContent: 'center',
        '& .MuiPaginationItem-previousNext': {
            border: 'none !important',
            outline: 'none !important',
        },
        '& .MuiButtonBase-root': {
            background: '#FFFFFF',
            border: '1px solid #DBE0E3',
            borderRadius: 10,
            fontWeight: 600,
            fontSize: 14,
            lineHeight: '20px',
            color: '#7E7E7E',
        },
        '& .Mui-selected': {
            color: '#FFFFFF',
            backgroundColor: ' #7E7E7E   !important',
            border: 'none !important',
            outline: 'none !important',
            borderRadius: '10px',
        },
        '& .MuiSvgIcon-root': {
            fontSize: '1.5rem',
        },
    },
}));
