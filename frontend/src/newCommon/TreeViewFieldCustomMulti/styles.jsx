import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    title:{
        color: '#151515',
        fontSize: 14,
        fontWeight: 500,
        marginBottom: 12,
    },
    selectedDepartment:{
        '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            paddingTop: 2,
            paddingBottom: 2,
            minHeight: 44,
            '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: '#E3E3E3',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#E3E3E3',
            }
        },
        '& .MuiInputBase-input': {
            cursor: 'default',
        },
        '& .MuiOutlinedInput-notchedOutline':{
            borderColor: '#E3E3E3',
        },
        '& .MuiInputBase-input::placeholder': {
            color: '#7C8694',
            fontStyle: 'normal',
            opacity: 1,
        },
    },
    arrowDown: {
        width: '20px',
        height: '6px',
        pointerEvents: 'none',
        position: 'absolute',
        top: '50%',
        transform: 'translateY(-50%)',
    },
    searchIcon: {
        width: '25px',
        height: '20px',
        pointerEvents: 'none',
        position: 'absolute',
        top: '50%',
        transform: 'translateY(-50%)',
    },
    treeNode: {
        paddingLeft: 10,
    },

    placeholderInput: {
        '&::placeholder': {
            fontStyle: 'normal',
            color: '#000',
            opacity: 1,   
        },
    },
}));