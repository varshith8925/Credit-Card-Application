import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  Pagination,
  Table,
} from '@/components/common';
import { FormField, Input, PasswordInput, Select } from '@/components/forms';
import { PublicLayout } from '@/components/layout';
import { ThemeProvider } from '@/context/ThemeContext';
import { normalizeApiError } from '@/utils/errorParser';
import { formatUsd } from '@/utils/formatters';

describe('Phase 1 Design System & Primitives', () => {
  it('renders Button with loading state and disables interaction', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Submit Application
      </Button>,
    );
    const btn = screen.getByRole('button', { name: /submit application/i });
    expect(btn).toBeDisabled();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('toggles PasswordInput visibility', async () => {
    render(<PasswordInput placeholder="Enter password" />);
    const input = screen.getByPlaceholderText('Enter password');
    expect(input).toHaveAttribute('type', 'password');

    const toggle = screen.getByRole('button', { name: /show value/i });
    await userEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
  });

  it('renders FormField error state and associates label', () => {
    render(
      <FormField label="Annual Salary (USD)" htmlFor="salary" error="Must be greater than zero" required>
        <Input id="salary" hasError />
      </FormField>,
    );
    expect(screen.getByLabelText(/annual salary/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Must be greater than zero');
  });

  it('renders Select options', () => {
    render(
      <Select
        aria-label="Employment Type"
        options={[
          { value: 'SALARIED', label: 'Salaried' },
          { value: 'SELF_EMPLOYED', label: 'Self Employed' },
        ]}
      />,
    );
    expect(screen.getByRole('combobox', { name: /employment type/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Salaried' })).toBeInTheDocument();
  });

  it('renders Badge, PageHeader, LoadingState, EmptyState, ErrorState, Modal, Table, and Pagination', async () => {
    const onPageChange = vi.fn();
    render(
      <div>
        <PageHeader eyebrow="Customer" title="Cards" description="Manage your issued cards" />
        <Badge variant="success" dot>
          PIN Configured
        </Badge>
        <LoadingState title="Fetching records" />
        <EmptyState title="No cards yet" description="Submit an application to get started." />
        <ErrorState message="Request failed" />
        <Modal open title="Confirm Action" onClose={vi.fn()}>
          <p>Modal body</p>
        </Modal>
        <Table
          columns={[{ key: 'name', header: 'Name', render: (row: { id: number; name: string }) => row.name }]}
          data={[{ id: 1, name: 'Platinum' }]}
          rowKey={(row) => row.id}
        />
        <Pagination page={0} totalPages={3} totalElements={25} size={10} onPageChange={onPageChange} />
      </div>,
    );

    expect(screen.getByText('PIN Configured')).toBeInTheDocument();
    expect(screen.getByText('Fetching records')).toBeInTheDocument();
    expect(screen.getByText('No cards yet')).toBeInTheDocument();
    expect(screen.getByText('Request failed')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Platinum')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('renders PublicLayout navigation links and switches themes', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <PublicLayout />
        </ThemeProvider>
      </MemoryRouter>,
    );
    expect(screen.getAllByText('Team911').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /apply now/i })).toHaveAttribute('href', '/register');

    const darkButtons = screen.getAllByRole('button', { name: /dark/i });
    await userEvent.click(darkButtons[0]!);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('formats USD and normalizes errors', () => {
    expect(formatUsd(40000)).toBe('$40,000');
    const normalized = normalizeApiError(new Error('Something went wrong'));
    expect(normalized.message).toBe('Something went wrong');
    expect(normalized.isNetworkError).toBe(false);
  });
});
