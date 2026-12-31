import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { Card, CardNumber, CardTitle, Container, RetryButton, StatusMessage } from './styles';

const initialCards = [
  { title: 'Total de Produtos', value: '...' },
  { title: 'Pedidos', value: '...' },
  { title: 'Categorias', value: '...' },
  { title: 'Pedidos Finalizados', value: '...' },
];

function countOrError(result, count) {
  if (result.status !== 'fulfilled' || !Array.isArray(result.value)) {
    return 'Erro';
  }
  return count(result.value);
}

export default function Dashboard() {
  const [cards, setCards] = useState(initialCards);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setHasError(false);
    setCards(initialCards);

    // allSettled: se um endpoint falhar (ex.: /orders), os outros
    // cartões continuam mostrando os valores em vez de tudo ficar em '-'.
    const [products, orders, categories] = await Promise.allSettled([
      api.get('/products').then((r) => r.data),
      api.get('/orders').then((r) => r.data),
      api.get('/categories').then((r) => r.data),
    ]);

    setCards([
      { title: 'Total de Produtos', value: countOrError(products, (data) => data.length) },
      {
        title: 'Pedidos',
        value: countOrError(orders, (data) =>
          data.filter((order) => order.status !== 'Entregue').length,
        ),
      },
      { title: 'Categorias', value: countOrError(categories, (data) => data.length) },
      {
        title: 'Pedidos Finalizados',
        value: countOrError(orders, (data) =>
          data.filter((order) => order.status === 'Entregue').length,
        ),
      },
    ]);

    setHasError(
      [products, orders, categories].some(
        (result) => result.status !== 'fulfilled' || !Array.isArray(result.value),
      ),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <>
      {loading && <StatusMessage>Carregando dados do painel...</StatusMessage>}
      {!loading && hasError && (
        <StatusMessage>
          Não foi possível carregar todos os dados.{' '}
          <RetryButton type="button" onClick={fetchData}>
            Tentar novamente
          </RetryButton>
        </StatusMessage>
      )}
      <Container>
        {cards.map((card) => (
          <Card key={card.title}>
            <CardTitle>{card.title}</CardTitle>
            <CardNumber>{card.value}</CardNumber>
          </Card>
        ))}
      </Container>
    </>
  );
}
