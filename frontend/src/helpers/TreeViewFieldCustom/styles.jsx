import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    title:{
        fontSize: 14,
        color: '#000000',
        fontWeight: 400
    },
    selectedDepartment:{
        '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            paddingTop: 2,
            paddingBottom: 2,
            borderColor: '#D8D8D8'
        }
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
    }
}));