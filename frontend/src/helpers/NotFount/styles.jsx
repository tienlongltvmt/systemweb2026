import { makeStyles} from '@material-ui/core/styles';
export default makeStyles((theme)=>({
    notFoundContainer:{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection:'column',
        marginTop:100,
    },
    ButtonBack:{
        width: '223px',
        height: '40px',
        backgroundColor: '#007FFF',
        '&:hover':{
            backgroundColor: '#007FFF',
        }
    }
}));