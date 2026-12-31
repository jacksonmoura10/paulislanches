import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { CardProduct } from '../../components/CardProduct';
import { api } from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';

import {
  BackButton,
  Banner,
  CategoryButton,
  CategoryMenu,
  Container,
  Feedback,
  ProductsContainer,
} from './styles';

export function Menu() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [queryParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState(() => {
    const categoryId = Number(queryParams.get('categorias'));
    return categoryId || 0;
  });

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setLoadError(false);

    const [categoriesResult, productsResult] = await Promise.allSettled([
      api.get('/categories'),
      api.get('/products'),
    ]);

    if (categoriesResult.status === 'fulfilled') {
      setCategories([{ id: 0, name: 'Todas' }, ...categoriesResult.value.data]);
    }

    if (productsResult.status === 'fulfilled') {
      const newProducts = productsResult.value.data.map((product) => ({
        ...product,
        currencyValue: formatPrice(product.price),
      }));
      setProducts(newProducts);
      setFilteredProducts(newProducts);
    }

    if (categoriesResult.status !== 'fulfilled' || productsResult.status !== 'fulfilled') {
      setLoadError(true);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  useEffect(() => {
    const categoryId = Number(queryParams.get('categorias'));
    setActiveCategory(categoryId || 0);
  }, [queryParams]);

  useEffect(() => {
    if (activeCategory === 0) {
      setFilteredProducts(products);
    } else {
      const newFilteredProducts = products.filter(
        (product) => product.category_id === activeCategory,
      );

      setFilteredProducts(newFilteredProducts);
    }
  }, [products, activeCategory]);

  return (
    <Container>
      <Banner>
        <div>
          <h1>
            O MELHOR
            <br />
            HAMBÚRGUER
            <br />
            ESTÁ AQUI!
          </h1>

          <p>Esse cardápio está irresistível!</p>
        </div>
      </Banner>

      <BackButton type="button" onClick={() => navigate(-1)}>
        Voltar
      </BackButton>

      <CategoryMenu>
        {categories.map((category) => (
          <CategoryButton
            key={category.id}
            type="button"
            $isActiveCategory={category.id === activeCategory}
            onClick={() => {
              setActiveCategory(category.id);

              navigate(
                category.id === 0
                  ? '/cardapio'
                  : `/cardapio?categorias=${category.id}`,
                { replace: true },
              );
            }}
          >
            {category.name}
          </CategoryButton>
        ))}
      </CategoryMenu>

      {loading && <Feedback>Carregando cardápio...</Feedback>}

      {!loading && loadError && (
        <Feedback>
          Não foi possível carregar o cardápio.{' '}
          <button type="button" onClick={loadMenu}>
            Tentar novamente
          </button>
        </Feedback>
      )}

      {!loading && !loadError && filteredProducts.length === 0 && (
        <Feedback>Nenhum produto encontrado nesta categoria.</Feedback>
      )}

      <ProductsContainer>
        {filteredProducts.map((product) => (
          <CardProduct key={product.id} product={product} />
        ))}
      </ProductsContainer>
    </Container>
  );
}
