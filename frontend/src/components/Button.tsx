export const Button = ({onClick, children}: {onClick: () => void, children:React.ReactNode}) =>{

    return(
        <button onClick={onClick} className="inline-flex h-12 items-center justify-center rounded-lg bg-ink px-5 font-medium text-paper transition-colors duration-150 hover:bg-[#30302e]">
            {children}
        </button>  
    )
}
