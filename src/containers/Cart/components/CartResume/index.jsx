import { useState } from 'react';
import { useCart } from '../../../../hooks/CartContext';
import { api } from '../../../../services/api';
import { Button, Container, ErrorMessage, Field, Row } from './styles';

export default function CartResume() {
  const { cartProducts, clearCart } = useCart();

  const [clientName, setClientName] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const total = cartProducts.reduce((acc, product) => {
    return acc + product.price * product.quantity;
  }, 0);

  const totalItems = cartProducts.reduce((acc, product) => {
    return acc + product.quantity;
  }, 0);

  function formatCurrency(value) {
    return (Number(value) / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  async function handleFinishOrder() {
    if (sending) return;

    if (cartProducts.length === 0) {
      setError('Seu carrinho está vazio.');
      return;
    }

    if (!clientName.trim() || !address.trim() || !paymentMethod) {
      setError('Preencha nome, endereço e forma de pagamento.');
      return;
    }

    setError('');
    setSending(true);

    // Abre a aba do WhatsApp ainda no clique: abrir depois do await
    // é bloqueado pelo navegador como popup e o pedido "não finaliza".
    const whatsappWindow = window.open('', '_blank');

    try {
      await api.post('/orders', {
        products: cartProducts.map((product) => ({
          id: product.id,
          quantity: product.quantity,
        })),
      });
    } catch (err) {
      if (whatsappWindow) whatsappWindow.close();
      setSending(false);
      setError(
        err.response?.status === 401
          ? 'Sua sessão expirou. Faça login novamente e tente outra vez.'
          : 'Erro ao registrar pedido. Confira sua conexão e tente novamente.',
      );
      return;
    }

    const productsMessage = cartProducts
      .map((product) => {
        const subtotal = product.price * product.quantity;

        return `• ${product.name}
Qtd: ${product.quantity}
Subtotal: ${formatCurrency(subtotal)}`;
      })
      .join('\n\n');

    const message = `
Olá! Gostaria de fazer um pedido.

Nome: ${clientName.trim()}
Endereço: ${address.trim()}
Pagamento: ${paymentMethod}

Itens:
${productsMessage}

Total: ${formatCurrency(total)}
`;

    const phone = '5533999886976';
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    if (whatsappWindow) {
      whatsappWindow.location.href = whatsappUrl;
    } else {
      window.location.href = whatsappUrl;
    }

    clearCart();
    setSending(false);
  }

  return (
    <Container>
      <h3>Resumo</h3>

      <Row>
        <span>Itens</span>
        <strong>{totalItems}</strong>
      </Row>

      <Row>
        <span>Total</span>
        <strong>{formatCurrency(total)}</strong>
      </Row>

      <Field>
        <label>Nome</label>
        <input
          type="text"
          placeholder="Digite seu nome"
          value={clientName}
          onChange={(event) => setClientName(event.target.value)}
        />
      </Field>

      <Field>
        <label>Endereço</label>
        <input
          type="text"
          placeholder="Rua, número, bairro"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
      </Field>

      <Field>
        <label>Pagamento</label>
        <select
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value)}
        >
          <option value="">Selecione</option>
          <option value="Pix">Pix</option>
          <option value="Cartão">Cartão</option>
          <option value="Dinheiro">Dinheiro</option>
        </select>
      </Field>

      {error && <ErrorMessage role="alert">{error}</ErrorMessage>}

      <Button type="button" onClick={handleFinishOrder} disabled={sending}>
        {sending ? 'Enviando pedido...' : 'Finalizar pelo WhatsApp'}
      </Button>

      <Button type="button" $secondary onClick={clearCart} disabled={sending}>
        Limpar Carrinho
      </Button>
    </Container>
  );
}
