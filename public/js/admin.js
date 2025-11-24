const deleteProduct = (btn) => {
    const prodId = btn.parentNode.querySelector('[name=productId]').value;
    const csrf = btn.parentNode.querySelector('[name=_csrf]').value;
    const form = btn.closest('form');
    const productCard = btn.closest('.product-card');

    fetch('/admin/product/' + prodId, {
        method:'DELETE',
        headers:{
            'csrf-token' : csrf
        }
    })
    .then(result=>{
        return result.json();

    })
    .then(data=>{
        console.log(data);
        productCard.parentNode.removeChild(productCard);
    })
    .catch(err=>{
        console.log(err);
    });
};